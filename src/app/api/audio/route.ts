import { NextResponse } from "next/server";
import { extractGoogleDriveFileId } from "@/lib/google-drive";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ items: [], persisted: false });
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk melihat daftar Audio Overview." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("audio_overviews")
      .select("*")
      .order("phase", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Gagal mengambil daftar audio overview." },
        { status: 500 }
      );
    }

    return NextResponse.json({ items: data ?? [], persisted: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memuat audio overview." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      title?: string;
      phase?: number;
      gdriveInput?: string;
      description?: string;
      durationLabel?: string;
    };

    const title = (body.title ?? "").trim();
    const phase = Number(body.phase ?? 1);
    const fileId = extractGoogleDriveFileId(body.gdriveInput ?? "");
    const description = (body.description ?? "").trim() || null;
    const durationLabel = (body.durationLabel ?? "").trim() || null;

    if (!title) {
      return NextResponse.json(
        { error: "Judul Audio Overview wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(phase) || phase < 1 || phase > 4) {
      return NextResponse.json(
        { error: "Fase harus dipilih antara 1 sampai 4." },
        { status: 400 }
      );
    }

    if (!fileId) {
      return NextResponse.json(
        {
          error:
            "Link atau File ID Google Drive tidak valid. Pastikan menyalin link berbagi Google Drive atau File ID-nya.",
        },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        item: {
          id: `local-${Date.now()}`,
          user_id: null,
          phase,
          title,
          description,
          gdrive_file_id: fileId,
          duration_label: durationLabel,
          created_at: new Date().toISOString(),
        },
        persisted: false,
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk menambahkan Audio Overview." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("audio_overviews")
      .insert({
        user_id: user.id,
        phase,
        title,
        description,
        gdrive_file_id: fileId,
        duration_label: durationLabel,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Gagal menyimpan Audio Overview ke database." },
        { status: 500 }
      );
    }

    return NextResponse.json({ item: data, persisted: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan Audio Overview." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") ?? "";

    if (!id) {
      return NextResponse.json(
        { error: "ID audio tidak ditemukan." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured() || !UUID_REGEX.test(id)) {
      return NextResponse.json({ deleted: true, persisted: false });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk menghapus Audio Overview." },
        { status: 401 }
      );
    }

    const { error } = await supabase
      .from("audio_overviews")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Gagal menghapus Audio Overview." },
        { status: 500 }
      );
    }

    return NextResponse.json({ deleted: true, persisted: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus Audio Overview." },
      { status: 500 }
    );
  }
}

