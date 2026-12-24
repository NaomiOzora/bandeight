import crypto from "crypto";
import { NextResponse } from "next/server";

/**
 * Verifies the incoming Vercel Cron / manual trigger Authorization header
 * against process.env.CRON_SECRET using constant-time comparison.
 */
export function verifyCronRequest(request: Request): NextResponse | null {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET belum dikonfigurasi di server." },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const expectedHeader = `Bearer ${expectedSecret}`;

  const providedBuf = Buffer.from(authHeader);
  const expectedBuf = Buffer.from(expectedHeader);

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return NextResponse.json(
      { error: "Unauthorized cron request." },
      { status: 401 }
    );
  }

  return null;
}

