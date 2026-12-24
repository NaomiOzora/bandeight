import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const MIN_TARGET_SECONDS = 900; // 15 minutes
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getJakartaDateString(date = new Date()): string {
  // Format YYYY-MM-DD in Asia/Jakarta (WIB) so 21.00 WIB study sessions count on the right calendar day
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function getPreviousDateString(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      sessionId?: string | null;
      moduleId?: string | null;
      startedAt?: string;
      durationSeconds?: number;
      forceEarly?: boolean;
    };

    const now = new Date();
    const computedFromStart =
      body.startedAt && !Number.isNaN(Date.parse(body.startedAt))
        ? Math.max(
            0,
            Math.floor((now.getTime() - Date.parse(body.startedAt)) / 1000)
          )
        : 0;

    const durationSeconds = Math.max(
      computedFromStart,
      Math.max(0, Math.floor(Number(body.durationSeconds ?? 0)))
    );

    const metTarget = durationSeconds >= MIN_TARGET_SECONDS;
    const finalStatus = metTarget ? "completed" : "abandoned";

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        sessionId: body.sessionId ?? null,
        durationSeconds,
        status: finalStatus,
        metTarget,
        streakUpdated: false,
        advancedModule: metTarget,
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

    let resolvedSessionId =
      body.sessionId && UUID_REGEX.test(body.sessionId) ? body.sessionId : null;
    const validModuleId =
      body.moduleId && UUID_REGEX.test(body.moduleId) ? body.moduleId : null;

    if (resolvedSessionId) {
      // Server-side elapsed check against DB started_at to prevent drift
      const { data: existing } = await supabase
        .from("study_sessions")
        .select("id, started_at, status, module_id")
        .eq("id", resolvedSessionId)
        .eq("user_id", user.id)
        .maybeSingle();

      const alreadyCompleted = existing?.status === "completed";
      const resolvedModuleId = validModuleId ?? existing?.module_id ?? null;

      const serverDuration = existing?.started_at
        ? Math.max(
            0,
            Math.floor((now.getTime() - Date.parse(existing.started_at)) / 1000)
          )
        : durationSeconds;

      const finalDuration = Math.max(serverDuration, durationSeconds);
      const serverMetTarget = finalDuration >= MIN_TARGET_SECONDS;
      const serverStatus = serverMetTarget ? "completed" : "abandoned";

      await supabase
        .from("study_sessions")
        .update({
          completed_at: now.toISOString(),
          duration_seconds: finalDuration,
          status: serverStatus,
        })
        .eq("id", resolvedSessionId)
        .eq("user_id", user.id);

      let streakUpdated = false;
      let currentStreak: number | undefined;
      let nextDayIndex: number | undefined;
      let advancedModule = false;

      if (serverMetTarget && !alreadyCompleted) {
        const progressResult = await updateUserProgressAndStreak(
          supabase,
          user.id,
          resolvedModuleId,
          now
        );
        streakUpdated = progressResult.streakUpdated;
        currentStreak = progressResult.currentStreak;
        nextDayIndex = progressResult.nextDayIndex;
        advancedModule = progressResult.advancedModule;
      }

      return NextResponse.json({
        sessionId: resolvedSessionId,
        durationSeconds: finalDuration,
        status: serverStatus,
        metTarget: serverMetTarget,
        streakUpdated,
        currentStreak,
        nextDayIndex,
        advancedModule,
        persisted: true,
      });
    }

    // Fallback: insert a completed/abandoned session if none existed yet
    const startedAtIso =
      body.startedAt && !Number.isNaN(Date.parse(body.startedAt))
        ? new Date(body.startedAt).toISOString()
        : new Date(now.getTime() - durationSeconds * 1000).toISOString();

    const { data: created } = await supabase
      .from("study_sessions")
      .insert({
        user_id: user.id,
        module_id: validModuleId,
        started_at: startedAtIso,
        completed_at: now.toISOString(),
        duration_seconds: durationSeconds,
        status: finalStatus,
      })
      .select("id")
      .single();

    resolvedSessionId = created?.id ?? null;

    let streakUpdated = false;
    let currentStreak: number | undefined;
    let nextDayIndex: number | undefined;
    let advancedModule = false;

    if (metTarget) {
      const progressResult = await updateUserProgressAndStreak(
        supabase,
        user.id,
        validModuleId,
        now
      );
      streakUpdated = progressResult.streakUpdated;
      currentStreak = progressResult.currentStreak;
      nextDayIndex = progressResult.nextDayIndex;
      advancedModule = progressResult.advancedModule;
    }

    return NextResponse.json({
      sessionId: resolvedSessionId,
      durationSeconds,
      status: finalStatus,
      metTarget,
      streakUpdated,
      currentStreak,
      nextDayIndex,
      advancedModule,
      persisted: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyelesaikan sesi belajar." },
      { status: 500 }
    );
  }
}

/**
 * Decouples daily streak (max +1 per calendar day) from curriculum progression
 * (current_day_index can advance multiple times in the same day when a learner
 * completes multiple modules self-paced).
 */
async function updateUserProgressAndStreak(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  moduleId: string | null,
  now: Date
): Promise<{
  streakUpdated: boolean;
  currentStreak: number;
  nextDayIndex: number;
  advancedModule: boolean;
}> {
  const todayWib = getJakartaDateString(now);
  const yesterdayWib = getPreviousDateString(todayWib);

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "current_streak, longest_streak, last_study_date, current_day_index"
    )
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    return {
      streakUpdated: false,
      currentStreak: 0,
      nextDayIndex: 1,
      advancedModule: false,
    };
  }

  const currentDayIndex = Math.min(
    730,
    Math.max(1, profile.current_day_index ?? 1)
  );

  // Determine the sequential day index of the completed module (if known)
  let completedModuleDayIndex: number | null = null;
  if (moduleId) {
    const { data: mod } = await supabase
      .from("curriculum_modules")
      .select("week_number, day_of_week")
      .eq("id", moduleId)
      .maybeSingle();

    if (mod) {
      completedModuleDayIndex = (mod.week_number - 1) * 7 + mod.day_of_week;
    }
  }

  // Advance current_day_index freely (even multiple times per day!) whenever
  // the user finishes their active day or a newer module. Re-doing an older
  // completed module will not unexpectedly push current_day_index forward.
  let nextDayIndex = currentDayIndex;
  let advancedModule = false;
  if (
    completedModuleDayIndex === null ||
    completedModuleDayIndex >= currentDayIndex
  ) {
    const targetNext =
      completedModuleDayIndex !== null
        ? Math.max(currentDayIndex + 1, completedModuleDayIndex + 1)
        : currentDayIndex + 1;
    nextDayIndex = Math.min(730, targetNext);
    advancedModule = nextDayIndex > currentDayIndex;
  }

  // Daily streak increments at most once per WIB calendar day
  const alreadyCreditedStreakToday = profile.last_study_date === todayWib;
  let nextStreak = profile.current_streak ?? 0;
  let nextLongest = profile.longest_streak ?? 0;
  let streakUpdated = false;

  if (!alreadyCreditedStreakToday) {
    nextStreak =
      profile.last_study_date === yesterdayWib
        ? (profile.current_streak ?? 0) + 1
        : 1;
    nextLongest = Math.max(nextLongest, nextStreak);
    streakUpdated = true;
  }

  if (streakUpdated || advancedModule) {
    await supabase
      .from("profiles")
      .update({
        current_streak: nextStreak,
        longest_streak: nextLongest,
        last_study_date: todayWib,
        current_day_index: nextDayIndex,
      })
      .eq("id", userId);
  }

  return {
    streakUpdated,
    currentStreak: nextStreak,
    nextDayIndex,
    advancedModule,
  };
}
