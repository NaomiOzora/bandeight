import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      moduleId?: string | null;
      startedAt?: string;
    };

    const startedAtIso =
      body.startedAt && !Number.isNaN(Date.parse(body.startedAt))
        ? new Date(body.startedAt).toISOString()
        : new Date().toISOString();

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        sessionId: null,
        startedAt: startedAtIso,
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
        { error: "Sesi autentikasi tidak ditemukan. Silakan masuk kembali." },
        { status: 401 }
      );
    }

    const validModuleId =
      body.moduleId && UUID_REGEX.test(body.moduleId) ? body.moduleId : null;

    // Reuse an existing in_progress session for the same module if present
    let existingQuery = supabase
      .from("study_sessions")
      .select("id, started_at")
      .eq("user_id", user.id)
      .eq("status", "in_progress")
      .order("started_at", { ascending: false })
      .limit(1);

    if (validModuleId) {
      existingQuery = existingQuery.eq("module_id", validModuleId);
    }

    const { data: existing } = await existingQuery.maybeSingle();

    if (existing?.id) {
      return NextResponse.json({
        sessionId: existing.id,
        startedAt: existing.started_at,
        persisted: true,
        resumed: true,
      });
    }

    const { data: created, error: insertError } = await supabase
      .from("study_sessions")
      .insert({
        user_id: user.id,
        module_id: validModuleId,
        started_at: startedAtIso,
        duration_seconds: 0,
        status: "in_progress",
      })
      .select("id, started_at")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: "Gagal menyimpan awal sesi belajar." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      sessionId: created.id,
      startedAt: created.started_at,
      persisted: true,
      resumed: false,
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memulai sesi belajar." },
      { status: 500 }
    );
  }
}

