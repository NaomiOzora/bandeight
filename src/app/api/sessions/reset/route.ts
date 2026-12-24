import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Resets an active or accidentally completed lesson so the learner can
 * re-study from that exact material cleanly.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      moduleId?: string | null;
      materialIndex?: number;
      rollbackProgress?: boolean;
    };

    const targetMaterialIndex =
      typeof body.materialIndex === "number" &&
      Number.isFinite(body.materialIndex)
        ? Math.min(730, Math.max(1, Math.floor(body.materialIndex)))
        : null;
    const rollbackProgress = body.rollbackProgress !== false;

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        currentDayIndex: targetMaterialIndex ?? 1,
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
        { error: "Silakan masuk untuk memulai ulang materi." },
        { status: 401 }
      );
    }

    const validModuleId =
      body.moduleId && UUID_REGEX.test(body.moduleId) ? body.moduleId : null;

    // 1. Clear any active in_progress session for this user
    await supabase
      .from("study_sessions")
      .update({
        status: "abandoned",
        completed_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("status", "in_progress");

    // 2. If rolling back progress to this material, also clear its completed status
    //    and move profiles.current_day_index back to targetMaterialIndex
    let resolvedDayIndex: number | null = targetMaterialIndex;

    if (rollbackProgress) {
      if (validModuleId) {
        await supabase
          .from("study_sessions")
          .update({ status: "abandoned" })
          .eq("user_id", user.id)
          .eq("module_id", validModuleId)
          .eq("status", "completed");
      }

      if (targetMaterialIndex !== null) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("current_day_index")
          .eq("id", user.id)
          .maybeSingle();

        const currentIndex = profile?.current_day_index ?? 1;
        if (targetMaterialIndex <= currentIndex) {
          await supabase
            .from("profiles")
            .update({ current_day_index: targetMaterialIndex })
            .eq("id", user.id);
          resolvedDayIndex = targetMaterialIndex;
        } else {
          resolvedDayIndex = currentIndex;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      currentDayIndex: resolvedDayIndex ?? 1,
      persisted: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memulai ulang sesi belajar." },
      { status: 500 }
    );
  }
}

