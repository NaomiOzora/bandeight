import { NextResponse, type NextRequest } from "next/server";
import {
  getGoogleDriveServiceAccountToken,
  isValidGoogleDriveFileId,
} from "@/lib/google-drive";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

async function proxyDriveAudio(
  request: NextRequest,
  fileId: string,
  method: "GET" | "HEAD"
): Promise<Response> {
  if (!isValidGoogleDriveFileId(fileId)) {
    return NextResponse.json(
      { error: "Google Drive File ID tidak valid." },
      { status: 400 }
    );
  }

  // Require authenticated user when Supabase is configured
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk memutar audio." },
        { status: 401 }
      );
    }
  }

  const rangeHeader = request.headers.get("range");
  const upstreamHeaders: Record<string, string> = {
    "User-Agent": "BandEight-Audio-Proxy/1.0",
  };
  if (rangeHeader) {
    upstreamHeaders["Range"] = rangeHeader;
  }

  let upstreamUrl: string;
  let token: string | null = null;

  try {
    token = await getGoogleDriveServiceAccountToken();
  } catch (err) {
    console.error("[/api/audio] Service Account token error:", err);
  }

  let authMode: "service-account" | "api-key" | "public" = "public";
  if (token) {
    upstreamUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`;
    upstreamHeaders["Authorization"] = `Bearer ${token}`;
    authMode = "service-account";
  } else if (process.env.GOOGLE_DRIVE_API_KEY?.trim()) {
    const apiKey = encodeURIComponent(process.env.GOOGLE_DRIVE_API_KEY.trim());
    upstreamUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${apiKey}`;
    authMode = "api-key";
  } else {
    // Public-by-link Google Drive direct download endpoint (supports HTTP Range)
    upstreamUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
  }

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method,
      headers: upstreamHeaders,
      redirect: "follow",
    });

    if (!upstreamRes.ok && upstreamRes.status !== 206) {
      const status =
        upstreamRes.status === 404 || upstreamRes.status === 403
          ? upstreamRes.status
          : 502;
      return NextResponse.json(
        {
          error:
            status === 403
              ? "File Google Drive tidak dapat diakses. Pastikan akses berbagi (Viewer) telah dibuka untuk link publik atau email Service Account."
              : "Gagal mengambil stream audio dari Google Drive.",
        },
        { status }
      );
    }

    const upstreamContentType = upstreamRes.headers.get("content-type") || "";
    if (upstreamContentType.includes("text/html")) {
      return NextResponse.json(
        {
          error:
            "Google Drive mengembalikan halaman HTML bukan file audio. Pastikan izin file adalah 'Anyone with the link' atau dibagikan ke Service Account.",
        },
        { status: 403 }
      );
    }

    const responseHeaders = new Headers();
    const resolvedMime =
      !upstreamContentType ||
      upstreamContentType.includes("application/octet-stream")
        ? "audio/mpeg"
        : upstreamContentType;

    responseHeaders.set("Content-Type", resolvedMime);
    responseHeaders.set("Accept-Ranges", "bytes");
    responseHeaders.set("Cache-Control", "private, max-age=3600");
    responseHeaders.set("X-BandEight-Drive-Auth", authMode);

    const contentLength = upstreamRes.headers.get("content-length");
    if (contentLength) {
      responseHeaders.set("Content-Length", contentLength);
    }

    const contentRange = upstreamRes.headers.get("content-range");
    if (contentRange) {
      responseHeaders.set("Content-Range", contentRange);
    }

    const etag = upstreamRes.headers.get("etag");
    if (etag) {
      responseHeaders.set("ETag", etag);
    }

    return new Response(method === "HEAD" ? null : upstreamRes.body, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("[/api/audio] Stream proxy error:", err);
    return NextResponse.json(
      { error: "Koneksi stream audio ke Google Drive gagal." },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  return proxyDriveAudio(request, fileId, "GET");
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  return proxyDriveAudio(request, fileId, "HEAD");
}

