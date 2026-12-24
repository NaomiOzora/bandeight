import type { Metadata } from "next";
import { AlertCircle, BarChart3, Flame, ShieldCheck } from "lucide-react";
import { ErrorLogReviewList } from "@/components/progress/error-log-review-list";
import { ProfileSettingsCard } from "@/components/progress/profile-settings-card";
import { ProgressChartsClient } from "@/components/progress/progress-charts-client";
import type {
  DailyStudyPoint,
  QuizScorePoint,
} from "@/components/progress/weekly-charts";
import { WeeklyReportsArchive } from "@/components/progress/weekly-reports-archive";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type {
  BossFightResult,
  ErrorLog,
  Profile,
  WeeklyReport,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Progres",
};

function toJakartaIsoDate(date: Date): string {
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

function buildEmpty7DaySeries(now = new Date()): DailyStudyPoint[] {
  const shortWeekdayFmt = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  });

  const points: DailyStudyPoint[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
    const fullDate = toJakartaIsoDate(dt);
    const rawLabel = shortWeekdayFmt.format(dt).replace(/\.$/, "");
    points.push({
      dateLabel: rawLabel.slice(0, 3),
      fullDate,
      minutes: 0,
    });
  }
  return points;
}

export default async function ProgresPage() {
  let profile: Profile | null = null;
  let userEmail: string | null = null;
  let errorLogs: ErrorLog[] = [];
  let weeklyReports: WeeklyReport[] = [];
  let bossFightResults: BossFightResult[] = [];
  const studySeries: DailyStudyPoint[] = buildEmpty7DaySeries();
  let quizSeries: QuizScorePoint[] = [];
  let todayMinutes = 0;
  let todayModulesCompleted = 0;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        userEmail = user.email ?? null;
        const sevenDaysAgoIso = new Date(
          Date.now() - 7 * 24 * 60 * 60 * 1000
        ).toISOString();

        const [
          profileRes,
          sessionsRes,
          quizzesRes,
          errorsRes,
          reportsRes,
          bossFightsRes,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle<Profile>(),
          supabase
            .from("study_sessions")
            .select("started_at, duration_seconds, status")
            .eq("user_id", user.id)
            .gte("started_at", sevenDaysAgoIso),
          supabase
            .from("quiz_attempts")
            .select("module_id, score, total_questions, created_at, details_json")
            .eq("user_id", user.id)
            .order("created_at", { ascending: true })
            .limit(40),
          supabase
            .from("error_logs")
            .select("*")
            .eq("user_id", user.id)
            .lt("review_stage", 4)
            .order("next_review_at", { ascending: true })
            .limit(40),
          supabase
            .from("weekly_reports")
            .select("*")
            .eq("user_id", user.id)
            .order("week_start", { ascending: false })
            .limit(12),
          supabase
            .from("boss_fight_results")
            .select("*")
            .eq("user_id", user.id)
            .order("quarter_number", { ascending: true })
            .limit(16),
        ]);

        profile = profileRes.data ?? null;
        errorLogs = (errorsRes.data as ErrorLog[]) ?? [];
        weeklyReports = (reportsRes.data as WeeklyReport[]) ?? [];
        bossFightResults = (bossFightsRes.data as BossFightResult[]) ?? [];

        // Bucket study minutes into the 7-day Jakarta calendar window + track today's pace
        const todayJakarta = toJakartaIsoDate(new Date());
        const bucketMap = new Map<string, number>();
        let todaySecondsTotal = 0;
        for (const s of sessionsRes.data ?? []) {
          const dayKey = toJakartaIsoDate(new Date(s.started_at));
          const secs = s.duration_seconds ?? 0;
          bucketMap.set(dayKey, (bucketMap.get(dayKey) ?? 0) + secs);
          if (dayKey === todayJakarta) {
            todaySecondsTotal += secs;
            if (s.status === "completed") {
              todayModulesCompleted += 1;
            }
          }
        }
        todayMinutes = Math.round(todaySecondsTotal / 60);

        for (const point of studySeries) {
          const secs = bucketMap.get(point.fullDate) ?? 0;
          point.minutes = Math.round(secs / 60);
        }

        const shortDateFmt = new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          day: "numeric",
          month: "short",
        });

        // Only count FIRST attempt per module toward the cumulative quiz chart
        const seenModules = new Set<string>();
        const officialQuizzes = (quizzesRes.data ?? []).filter((q) => {
          const meta = q.details_json as
            | { is_first_attempt?: boolean }
            | unknown[]
            | null;
          if (
            meta &&
            !Array.isArray(meta) &&
            meta.is_first_attempt === false
          ) {
            return false;
          }
          if (q.module_id) {
            if (seenModules.has(q.module_id)) return false;
            seenModules.add(q.module_id);
          }
          return true;
        });

        quizSeries = officialQuizzes.slice(-10).map((q) => {
          const total = Math.max(1, q.total_questions ?? 1);
          const pct = Math.round(((q.score ?? 0) / total) * 100);
          return {
            label: shortDateFmt.format(new Date(q.created_at)),
            scorePct: pct,
            rawLabel: `${q.score}/${total}`,
          };
        });
      }
    } catch {
      // Fallback cleanly to empty dashboard when DB tables are not yet migrated
    }
  }

  const dueTodayCount = errorLogs.filter(
    (e) => Date.parse(e.next_review_at) <= Date.now()
  ).length;

  const completedMaterials = Math.max(
    0,
    (profile?.current_day_index ?? 1) - 1
  );
  const remainingMaterials = Math.max(0, 730 - completedMaterials);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
        <BarChart3 className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
        <span>Rapor, Error Log & Pengaturan</span>
      </div>

      <h1 className="mt-2">Progres Belajar</h1>
      <p className="reading-prose mt-2 text-ink-secondary">
        Pantau streak harian, sisa materi kurikulum, waktu & jumlah materi yang
        diselesaikan hari ini, serta grafik skor kuis (dihitung dari percobaan
        pertama tiap materi).
      </p>

      {/* Summary Metric Cards: Streak, Sisa Materi, Hari Ini, Streak Freeze */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
            <Flame className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
            <span>Streak Harian</span>
          </div>
          <p className="tabular-timer mt-2 text-[22px] font-medium text-ink-primary">
            {profile?.current_streak ?? 0}{" "}
            <span className="font-sans text-[13px] text-ink-secondary">
              hari
            </span>
          </p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            Rekor:{" "}
            <span className="font-mono tabular-nums text-ink-primary">
              {profile?.longest_streak ?? 0}
            </span>{" "}
            hari
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
            <BarChart3
              className="h-4 w-4 text-accent-primary"
              strokeWidth={1.75}
            />
            <span>Sisa Kurikulum</span>
          </div>
          <p className="tabular-timer mt-2 text-[22px] font-medium text-ink-primary">
            {remainingMaterials}{" "}
            <span className="font-sans text-[13px] text-ink-secondary">
              materi
            </span>
          </p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            Selesai:{" "}
            <span className="font-mono tabular-nums text-accent-primary">
              {completedMaterials}/730
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
            <ShieldCheck
              className="h-4 w-4 text-accent-primary"
              strokeWidth={1.75}
            />
            <span>Hari Ini</span>
          </div>
          <p className="tabular-timer mt-2 text-[22px] font-medium text-ink-primary">
            {todayMinutes}{" "}
            <span className="font-sans text-[13px] text-ink-secondary">
              menit
            </span>
          </p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            <span className="font-mono tabular-nums text-accent-primary">
              {todayModulesCompleted}
            </span>{" "}
            materi tuntas · Freeze:{" "}
            <span className="font-mono tabular-nums text-ink-primary">
              {profile?.streak_freezes_left ?? 1}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
            <AlertCircle
              className="h-4 w-4 text-status-warning"
              strokeWidth={1.75}
            />
            <span>Review Error Log</span>
          </div>
          <p className="tabular-timer mt-2 text-[22px] font-medium text-ink-primary">
            {dueTodayCount}{" "}
            <span className="font-sans text-[13px] text-ink-secondary">
              hari ini
            </span>
          </p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            Total aktif:{" "}
            <span className="font-mono tabular-nums text-ink-primary">
              {errorLogs.length}
            </span>{" "}
            pola
          </p>
        </div>
      </section>

      {/* Lazy-loaded Recharts: Weekly Study/Quiz + Quarterly Boss Fight Trajectory */}
      <ProgressChartsClient
        studyData={studySeries}
        quizData={quizSeries}
        bossFightResults={bossFightResults}
      />

      {/* Personal Error Log (Spaced Repetition) */}
      <ErrorLogReviewList initialErrors={errorLogs} />

      {/* Weekly Reports Archive */}
      <WeeklyReportsArchive reports={weeklyReports} />

      {/* Profile Settings (Name + 21.00 WIB Email Reminder Toggle + Sign Out) */}
      <ProfileSettingsCard
        userEmail={userEmail}
        initialFullName={profile?.full_name ?? ""}
        initialReminderEnabled={profile?.email_reminder_enabled ?? true}
        reminderTime={profile?.reminder_time ?? "21:00"}
        targetBand={Number(profile?.target_band ?? 8.0)}
      />

      {/* Appearance & Reading Environment Card */}
      <section className="mt-4 rounded-xl border border-border-subtle bg-surface p-5">
        <h2>Tampilan Ruang Baca</h2>
        <p className="mt-1.5 text-[14px] text-ink-secondary">
          Pilih palet Warm Paper untuk membaca di siang hari atau Warm Charcoal
          untuk sesi malam pukul 21.00 WIB. Preferensi tersimpan otomatis di
          perangkat ini.
        </p>
        <div className="mt-4 max-w-xs">
          <ThemeToggle variant="labeled" />
        </div>
      </section>
    </div>
  );
}
