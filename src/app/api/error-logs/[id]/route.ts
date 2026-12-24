import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Spaced repetition intervals: Stage 1 (+3d), Stage 2 (+7d), Stage 3 (+30d), Stage 4 (mastered)
function computeNextReviewDate(nextStage: number): string {
  const daysByStage: Record<number, number> = {
    1: 3,
    2: 7,
    3: 30,
    4: 365,
  };
  const days = daysByStage[nextStage] ?? 3;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      action?: "advance" | "reset";
      currentStage?: number;
    };

    const action = body.action === "reset" ? "reset" : "advance";
    const currentStage = Math.min(4, Math.max(1, Number(body.currentStage ?? 1)));
    const nextStage =
      action === "reset" ? 1 : Math.min(4, currentStage + 1);
    const nextReviewAt = computeNextReviewDate(nextStage);

    if (!isSupabaseConfigured() || !UUID_REGEX.test(id)) {
      return NextResponse.json({
        id,
        review_stage: nextStage,
        next_review_at: nextReviewAt,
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
        { error: "Silakan masuk untuk memperbarui status Error Log." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("error_logs")
      .update({
        review_stage: nextStage,
        next_review_at: nextReviewAt,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, review_stage, next_review_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Gagal memperbarui jadwal review Error Log." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ...data, persisted: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui Error Log." },
      { status: 500 }
    );
  }
}

