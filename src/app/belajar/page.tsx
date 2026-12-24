import type { Metadata } from "next";
import { StudyWorkspace } from "@/components/learn/study-workspace";
import { resolveDayProgression } from "@/lib/study/day-progression";
import { DEFAULT_FALLBACK_MODULE } from "@/lib/study/default-module";
import { getGoldStandardModule } from "@/lib/study/gold-standard-modules";
import {
  hydrateInteractiveModule,
  loadOrGenerateModuleForDay,
} from "@/lib/study/module-loader";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { CurriculumModule } from "@/types/database";

export const metadata: Metadata = {
  title: "Belajar",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getJakartaTodayInfo(now = new Date()) {
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";

  return {
    dateLabel,
    todayStartUtcIso: new Date(`${y}-${m}-${d}T00:00:00+07:00`).toISOString(),
  };
}

interface BelajarPageProps {
  searchParams: Promise<{ moduleId?: string; bossFight?: string }>;
}

export default async function BelajarPage({ searchParams }: BelajarPageProps) {
  const params = await searchParams;
  const requestedModuleId =
    params.moduleId && UUID_REGEX.test(params.moduleId)
      ? params.moduleId
      : null;
  const forceShowBossFight = params.bossFight === "1";

  const { dateLabel: todayDateLabel, todayStartUtcIso } = getJakartaTodayInfo();

  let activeModule: CurriculumModule = {
    ...DEFAULT_FALLBACK_MODULE,
    content_json: getGoldStandardModule(1, 1),
  };
  let dataSource: "supabase" | "generated-cached" | "fallback" = "fallback";
  let initialActiveSession: { id: string; started_at: string } | null = null;
  let recentErrorsCount = 0;
  let currentDayIndex = 1;
  let currentStreak = 0;
  let todayMinutes = 0;
  let todayModulesCompleted = 0;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // 1. Read user's sequential current_day_index (1..730) & streak
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("current_day_index, current_streak")
          .eq("id", user.id)
          .maybeSingle();

        currentDayIndex = Math.min(
          730,
          Math.max(1, profile?.current_day_index ?? 1)
        );
        currentStreak = profile?.current_streak ?? 0;
      }

      // 2. Load requested module OR sequential material (with on-demand 6-block JSON caching)
      if (requestedModuleId) {
        const { data } = await supabase
          .from("curriculum_modules")
          .select("*")
          .eq("id", requestedModuleId)
          .maybeSingle<CurriculumModule>();
        if (data) {
          const hydrated = await hydrateInteractiveModule(data, supabase);
          activeModule = hydrated.module;
          dataSource = hydrated.dataSource;
        }
      }

      if (dataSource === "fallback") {
        const loaded = await loadOrGenerateModuleForDay(
          currentDayIndex,
          supabase
        );
        activeModule = loaded.module;
        dataSource = loaded.dataSource;
      }

      // 3. Load active session, today's completed stats, and unresolved error_logs count
      if (user) {
        const [sessionRes, todaySessionsRes, errorCountRes] = await Promise.all(
          [
            supabase
              .from("study_sessions")
              .select("id, started_at, module_id")
              .eq("user_id", user.id)
              .eq("status", "in_progress")
              .order("started_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from("study_sessions")
              .select("duration_seconds, status")
              .eq("user_id", user.id)
              .gte("started_at", todayStartUtcIso),
            supabase
              .from("error_logs")
              .select("id", { count: "exact", head: true })
              .eq("user_id", user.id)
              .lt("review_stage", 4),
          ]
        );

        if (
          sessionRes.data &&
          (!sessionRes.data.module_id ||
            sessionRes.data.module_id === activeModule.id)
        ) {
          initialActiveSession = {
            id: sessionRes.data.id,
            started_at: sessionRes.data.started_at,
          };
        }

        if (todaySessionsRes.data) {
          const secs = todaySessionsRes.data.reduce(
            (acc, s) => acc + (s.duration_seconds ?? 0),
            0
          );
          todayMinutes = Math.round(secs / 60);
          todayModulesCompleted = todaySessionsRes.data.filter(
            (s) => s.status === "completed"
          ).length;
        }

        recentErrorsCount = errorCountRes.count ?? 0;
      }
    } catch {
      // Fallback cleanly when DB tables are not yet migrated/seeded
    }
  }

  const displayedMaterialIndex = requestedModuleId
    ? Math.min(
        730,
        Math.max(1, (activeModule.week_number - 1) * 7 + activeModule.day_of_week)
      )
    : currentDayIndex;
  const progression = resolveDayProgression(displayedMaterialIndex);
  const completedModulesTotal = Math.max(0, currentDayIndex - 1);

  return (
    <StudyWorkspace
      module={activeModule}
      initialActiveSession={initialActiveSession}
      recentErrorsCount={recentErrorsCount}
      dataSource={dataSource}
      materialIndex={progression.dayIndex}
      completedModulesTotal={completedModulesTotal}
      todayDateLabel={todayDateLabel}
      currentStreak={currentStreak}
      todayMinutes={todayMinutes}
      todayModulesCompleted={todayModulesCompleted}
      isBossFightWeek={progression.isBossFightWeek || forceShowBossFight}
      quarterNumber={progression.quarterNumber}
    />
  );
}
