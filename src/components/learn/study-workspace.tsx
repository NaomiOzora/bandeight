"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  BookMarked,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  StickyStudyHeader,
  formatStudyTime,
} from "@/components/layout/sticky-study-header";
import { AiTutorDrawer } from "@/components/learn/ai-tutor-drawer";
import { AutoQuizPanel } from "@/components/learn/auto-quiz-panel";
import { BossFightCard } from "@/components/learn/boss-fight-card";
import { EditorialMarkdown } from "@/components/learn/editorial-markdown";
import { InteractiveLessonStepper } from "@/components/learn/interactive-lesson-stepper";
import { ModuleExportActions } from "@/components/learn/module-export-actions";
import { WritingEvaluatorPanel } from "@/components/learn/writing-evaluator-panel";
import { SKILL_LABELS } from "@/lib/curriculum-metadata";
import { validateInteractiveModule } from "@/lib/study/validate-interactive-module";
import { cn } from "@/lib/utils";
import type { CurriculumModule } from "@/types/database";
import type { StoredActiveSession } from "@/types/learn";

const ACTIVE_SESSION_STORAGE_KEY = "bandeight-active-session";
const TARGET_SECONDS = 900; // 15 minutes (including quiz)
const TOTAL_CURRICULUM_MATERIALS = 730;

interface StudyWorkspaceProps {
  module: CurriculumModule;
  initialActiveSession: {
    id: string;
    started_at: string;
  } | null;
  recentErrorsCount: number;
  dataSource: "supabase" | "generated-cached" | "fallback";
  materialIndex: number; // 1..730
  completedModulesTotal: number;
  todayDateLabel: string; // Real calendar date e.g. "Kamis, 17 Des 2026"
  currentStreak: number;
  todayMinutes: number;
  todayModulesCompleted: number;
  isBossFightWeek: boolean;
  quarterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

function readStoredSession(): StoredActiveSession | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredActiveSession;
    if (!parsed.startedAt || Number.isNaN(Date.parse(parsed.startedAt))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session: StoredActiveSession | null) {
  try {
    if (!session) {
      window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        ACTIVE_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    }
  } catch {
    // ignore storage errors
  }
}

function calcElapsedSeconds(startedAtIso: string | null): number {
  if (!startedAtIso) return 0;
  const startMs = Date.parse(startedAtIso);
  if (Number.isNaN(startMs)) return 0;
  return Math.max(0, Math.floor((Date.now() - startMs) / 1000));
}

export function StudyWorkspace({
  module,
  initialActiveSession,
  recentErrorsCount,
  dataSource,
  materialIndex,
  completedModulesTotal,
  todayDateLabel,
  currentStreak,
  todayMinutes,
  todayModulesCompleted,
  isBossFightWeek,
  quarterNumber,
}: StudyWorkspaceProps) {
  const [sessionId, setSessionId] = useState<string | null>(
    initialActiveSession?.id ?? null
  );
  const [startedAt, setStartedAt] = useState<string | null>(
    initialActiveSession?.started_at ?? null
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [startingSession, setStartingSession] = useState(false);
  const [completingSession, setCompletingSession] = useState(false);
  const [resettingSession, setResettingSession] = useState(false);
  const [showEarlyConfirmModal, setShowEarlyConfirmModal] = useState(false);
  const [showRestartConfirmModal, setShowRestartConfirmModal] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  // Quiz is part of the 15-minute session — can be opened once session starts or after completion
  const [quizOpen, setQuizOpen] = useState(false);

  const [sessionFinished, setSessionFinished] = useState(false);
  const [completedSessionId, setCompletedSessionId] = useState<string | null>(
    null
  );
  const [completionSummary, setCompletionSummary] = useState<{
    durationSeconds: number;
    metTarget: boolean;
    streakUpdated: boolean;
    currentStreak?: number;
    nextDayIndex?: number;
    advancedModule?: boolean;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Hydrate Anti-Reset Timer from localStorage or server in_progress session
  useEffect(() => {
    const stored = readStoredSession();

    if (stored && stored.moduleId === module.id) {
      const resolvedId = stored.sessionId ?? initialActiveSession?.id ?? null;
      const resolvedStart = stored.startedAt;
      setSessionId(resolvedId);
      setStartedAt(resolvedStart);
      setElapsedSeconds(calcElapsedSeconds(resolvedStart));
      return;
    }

    if (initialActiveSession) {
      setSessionId(initialActiveSession.id);
      setStartedAt(initialActiveSession.started_at);
      setElapsedSeconds(calcElapsedSeconds(initialActiveSession.started_at));
      writeStoredSession({
        sessionId: initialActiveSession.id,
        moduleId: module.id,
        startedAt: initialActiveSession.started_at,
        targetSeconds: TARGET_SECONDS,
      });
    }
  }, [module.id, initialActiveSession]);

  // Recalculate from started_at timestamp every second AND on mobile screen wake
  useEffect(() => {
    if (!startedAt || sessionFinished) return;

    const syncElapsed = () => {
      setElapsedSeconds(calcElapsedSeconds(startedAt));
    };

    syncElapsed();
    const timer = window.setInterval(syncElapsed, 1000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        syncElapsed();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", syncElapsed);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", syncElapsed);
    };
  }, [startedAt, sessionFinished]);

  const isActive = Boolean(startedAt) && !sessionFinished;
  const targetReached = elapsedSeconds >= TARGET_SECONDS;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  const liveCompletedTotal = completionSummary?.nextDayIndex
    ? Math.max(completedModulesTotal, completionSummary.nextDayIndex - 1)
    : completedModulesTotal;
  const remainingMaterials = Math.max(
    0,
    TOTAL_CURRICULUM_MATERIALS - liveCompletedTotal
  );
  const overallProgressPct = Math.min(
    100,
    (liveCompletedTotal / TOTAL_CURRICULUM_MATERIALS) * 100
  );
  const liveStreak = completionSummary?.currentStreak ?? currentStreak;
  const liveTodayModules =
    todayModulesCompleted + (completionSummary?.metTarget ? 1 : 0);
  const liveTodayMinutes =
    todayMinutes + Math.round(elapsedSeconds / 60);

  const handleStartSession = useCallback(async () => {
    if (startingSession || isActive) return;

    setStartingSession(true);
    setStatusMessage(null);
    setSessionFinished(false);
    setCompletionSummary(null);

    const nowIso = new Date().toISOString();
    setStartedAt(nowIso);
    setElapsedSeconds(0);
    writeStoredSession({
      sessionId: null,
      moduleId: module.id,
      startedAt: nowIso,
      targetSeconds: TARGET_SECONDS,
    });

    try {
      const res = await fetch("/api/sessions/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId: module.id,
          startedAt: nowIso,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          sessionId?: string | null;
          startedAt?: string;
        };
        const syncedStart = data.startedAt || nowIso;
        const syncedId = data.sessionId ?? null;
        setSessionId(syncedId);
        setStartedAt(syncedStart);
        setElapsedSeconds(calcElapsedSeconds(syncedStart));
        writeStoredSession({
          sessionId: syncedId,
          moduleId: module.id,
          startedAt: syncedStart,
          targetSeconds: TARGET_SECONDS,
        });
      }
    } catch {
      // Keep localStorage timestamp running smoothly even offline
    } finally {
      setStartingSession(false);
    }
  }, [startingSession, isActive, module.id]);

  const finalizeSession = useCallback(
    async (forceEarly: boolean) => {
      if (completingSession) return;

      setCompletingSession(true);
      setShowEarlyConfirmModal(false);
      setStatusMessage(null);

      const finalElapsed = calcElapsedSeconds(startedAt);

      try {
        const res = await fetch("/api/sessions/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            moduleId: module.id,
            startedAt,
            durationSeconds: finalElapsed,
            forceEarly,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          sessionId?: string | null;
          durationSeconds?: number;
          metTarget?: boolean;
          streakUpdated?: boolean;
          currentStreak?: number;
          nextDayIndex?: number;
          advancedModule?: boolean;
          error?: string;
        };

        const resolvedDuration = data.durationSeconds ?? finalElapsed;
        const resolvedMetTarget =
          data.metTarget ?? resolvedDuration >= TARGET_SECONDS;

        writeStoredSession(null);
        setCompletedSessionId(data.sessionId ?? sessionId);
        setSessionFinished(true);
        setQuizOpen(true);
        setElapsedSeconds(resolvedDuration);
        setCompletionSummary({
          durationSeconds: resolvedDuration,
          metTarget: resolvedMetTarget,
          streakUpdated: Boolean(data.streakUpdated),
          currentStreak: data.currentStreak,
          nextDayIndex: data.nextDayIndex,
          advancedModule: Boolean(data.advancedModule),
        });
      } catch {
        setStatusMessage(
          "Gagal menyinkronkan akhir sesi ke server, tetapi kuis tetap dapat dikerjakan."
        );
        writeStoredSession(null);
        setCompletedSessionId(sessionId);
        setSessionFinished(true);
        setQuizOpen(true);
        setCompletionSummary({
          durationSeconds: finalElapsed,
          metTarget: finalElapsed >= TARGET_SECONDS,
          streakUpdated: false,
        });
      } finally {
        setCompletingSession(false);
      }
    },
    [completingSession, startedAt, sessionId, module.id]
  );

  function handleFinishButtonClick() {
    if (!isActive) return;
    if (elapsedSeconds < TARGET_SECONDS) {
      setShowEarlyConfirmModal(true);
      return;
    }
    void finalizeSession(false);
  }

  const handleRestartFromMaterial = useCallback(async () => {
    if (resettingSession) return;
    setResettingSession(true);
    setShowRestartConfirmModal(false);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/sessions/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId: module.id,
          materialIndex,
          rollbackProgress: true,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatusMessage(data.error || "Gagal memulai ulang materi.");
        return;
      }

      // Reset local timer & workspace state cleanly so user can restart from 00:00
      writeStoredSession(null);
      setSessionId(null);
      setStartedAt(null);
      setElapsedSeconds(0);
      setSessionFinished(false);
      setCompletedSessionId(null);
      setCompletionSummary(null);
      setQuizOpen(false);
      setStatusMessage(
        `Materi ${materialIndex} berhasil di-reset. Klik "Mulai Sesi 15 Menit" untuk belajar ulang dari awal.`
      );
    } catch {
      setStatusMessage("Koneksi gagal saat memulai ulang materi.");
    } finally {
      setResettingSession(false);
    }
  }, [resettingSession, module.id, materialIndex]);

  const isAlreadyCompletedMaterial =
    sessionFinished || materialIndex <= completedModulesTotal;

  const skillLabel = SKILL_LABELS[module.skill_focus] ?? module.skill_focus;
  const stickyLabel = `Materi ${materialIndex}/${TOTAL_CURRICULUM_MATERIALS} · Sisa ${remainingMaterials}`;

  const interactiveContent = validateInteractiveModule(module.content_json);
  const aiContextText = interactiveContent
    ? [
        `Title: ${interactiveContent.meta.title}`,
        `Theory: ${interactiveContent.theory_and_mechanism.core_explanation_id}`,
        `Patterns: ${interactiveContent.theory_and_mechanism.key_patterns.map((p) => `${p.pattern} (${p.example})`).join("; ")}`,
        `Common Traps: ${interactiveContent.common_traps.map((t) => `${t.wrong_example} -> ${t.correct_example}`).join("; ")}`,
        `Target Phrases: ${interactiveContent.interactive_drills.level_3_production.required_targets.join(", ")}`,
        `Model Band ${interactiveContent.model_answer.band_score}: ${interactiveContent.model_answer.paragraph}`,
      ].join("\n")
    : module.content_markdown;

  return (
    <div>
      {/* Sticky Study Header with JetBrains Mono tabular-nums & 2px Progress Bar */}
      <StickyStudyHeader
        elapsedSeconds={elapsedSeconds}
        targetSeconds={TARGET_SECONDS}
        sessionLabel={stickyLabel}
        isActive={isActive}
        actionSlot={
          <button
            type="button"
            onClick={() => setTutorOpen(true)}
            aria-label="Buka AI Tutor"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-2.5 text-[12.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer lg:hidden"
          >
            <MessageSquare
              className="h-4 w-4 text-accent-primary"
              strokeWidth={1.75}
            />
            <span className="hidden sm:inline">AI Tutor</span>
          </button>
        }
      />

      {/* Expanded Responsive Container (1-col Mobile/iPhone, 2-col Editorial Desktop) */}
      <div className="mx-auto max-w-[1280px] px-4 py-5 md:px-8 md:py-7">
        {/* Compact Mobile/Tablet Real-Time Status Strip (Hidden on Desktop where right column displays full panel) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-[12.5px] text-ink-secondary lg:hidden">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
            <Calendar
              className="h-3.5 w-3.5 text-accent-primary"
              strokeWidth={1.75}
            />
            {todayDateLabel}
          </span>
          <span className="font-mono tabular-nums">
            Sisa <strong className="text-ink-primary">{remainingMaterials}</strong>{" "}
            materi · Hari ini{" "}
            <strong className="text-accent-primary">{liveTodayModules}</strong>{" "}
            selesai
          </span>
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_390px] xl:gap-8">
          {/* LEFT COLUMN — Primary Reading & Practice Canvas */}
          <div className="min-w-0">
            {/* Metadata Row (No fake weekday names — pure Material # + Skill) */}
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2.5 py-1 font-medium text-accent-primary">
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                Fase {module.phase} · Bulan {module.month_number} · Minggu{" "}
                {module.week_number}
              </span>
              <span className="font-mono tabular-nums">
                Materi {materialIndex}/{TOTAL_CURRICULUM_MATERIALS} ·{" "}
                {skillLabel}
              </span>
            </div>

            {/* Page Title (22px mobile / 26px desktop Newsreader) */}
            <h1 className="mt-3">{module.title}</h1>

            {module.reference_source && (
              <p className="mt-2 flex items-start gap-2 text-[13px] text-ink-secondary">
                <BookMarked
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                />
                <span>Referensi: {module.reference_source}</span>
              </p>
            )}

            {/* Module Download (.md) + NotebookLM Video Overview Helper */}
            <div className="mt-3.5">
              <ModuleExportActions
                module={module}
                materialIndex={materialIndex}
                variant="full"
              />
            </div>

            {dataSource === "fallback" && (
              <div className="mt-4 rounded-lg border border-border-subtle bg-subtle px-4 py-2.5 text-[13px] text-ink-secondary">
                Menampilkan Materi 1 bawaan. Jalankan{" "}
                <code className="font-mono">supabase/schema.sql</code> dan{" "}
                <code className="font-mono">supabase/seed_curriculum.sql</code>{" "}
                agar progres sesi dan kuis tersimpan permanen ke akunmu.
              </div>
            )}

            {/* Session Control Bar (15 min standard INCLUDING quiz) */}
            <section className="mt-5 rounded-xl border border-border-subtle bg-surface p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] text-ink-secondary">
                    {sessionFinished
                      ? "Materi Selesai"
                      : isActive
                        ? targetReached
                          ? "Target 15 menit tercapai — siap tandai selesai"
                          : "Standar 15 menit per materi (sudah termasuk kuis)"
                        : "Standar Sesi Materi (Termasuk Kuis 5 Soal)"}
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="tabular-timer text-[22px] font-medium text-ink-primary">
                      {formatStudyTime(elapsedSeconds)}
                    </span>
                    <span className="tabular-timer text-[13px] text-ink-secondary">
                      / 15:00
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isActive && !sessionFinished && (
                    <button
                      type="button"
                      onClick={() => void handleStartSession()}
                      disabled={startingSession}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                    >
                      {startingSession ? (
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          strokeWidth={1.75}
                        />
                      ) : (
                        <Play className="h-4 w-4" strokeWidth={1.75} />
                      )}
                      <span>Mulai Sesi 15 Menit</span>
                    </button>
                  )}

                  {isActive && (
                    <>
                      <button
                        type="button"
                        onClick={() => setQuizOpen((prev) => !prev)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                      >
                        <BookCheck
                          className="h-4 w-4 text-accent-primary"
                          strokeWidth={1.75}
                        />
                        <span>{quizOpen ? "Sembunyikan Kuis" : "Buka Kuis"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleFinishButtonClick}
                        disabled={completingSession}
                        className={cn(
                          "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium transition-colors duration-150 ease-out cursor-pointer disabled:opacity-60",
                          targetReached
                            ? "bg-accent-primary text-canvas hover:bg-accent-hover"
                            : "border border-border-subtle bg-canvas text-ink-primary hover:bg-subtle"
                        )}
                      >
                        {completingSession ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            strokeWidth={1.75}
                          />
                        ) : targetReached ? (
                          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                        ) : (
                          <Lock
                            className="h-4 w-4 text-status-warning"
                            strokeWidth={1.75}
                          />
                        )}
                        <span>
                          {targetReached
                            ? "Tandai Materi Selesai"
                            : "Selesaikan Sesi"}
                        </span>
                      </button>
                    </>
                  )}

                  {(isActive || isAlreadyCompletedMaterial) && (
                    <button
                      type="button"
                      onClick={() => setShowRestartConfirmModal(true)}
                      disabled={resettingSession}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3.5 text-[13.5px] font-medium text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary disabled:opacity-50 cursor-pointer"
                    >
                      {resettingSession ? (
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          strokeWidth={1.75}
                        />
                      ) : (
                        <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                      )}
                      <span>Mulai Ulang</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setTutorOpen(true)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 text-[14px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer lg:hidden"
                  >
                    <MessageSquare
                      className="h-4 w-4 text-accent-primary"
                      strokeWidth={1.75}
                    />
                    <span>Tanya AI Tutor</span>
                  </button>
                </div>
              </div>

              {completionSummary && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-[13px]">
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1.5 text-ink-primary">
                      <Clock
                        className="h-3.5 w-3.5 text-accent-primary"
                        strokeWidth={1.75}
                      />
                      Durasi tercatat:{" "}
                      <strong className="font-mono tabular-nums">
                        {formatStudyTime(completionSummary.durationSeconds)}
                      </strong>
                    </span>
                    <p
                      className={
                        completionSummary.metTarget
                          ? "font-medium text-accent-primary"
                          : "text-status-warning"
                      }
                    >
                      {completionSummary.metTarget
                        ? completionSummary.advancedModule &&
                          completionSummary.nextDayIndex
                          ? `Materi selesai · Sisa ${Math.max(0, TOTAL_CURRICULUM_MATERIALS - (completionSummary.nextDayIndex - 1))} materi · Lanjut Materi ${completionSummary.nextDayIndex}`
                          : "Target 15 menit tercapai"
                        : "Berhenti di bawah 15 menit (materi belum ditandai selesai)"}
                    </p>
                  </div>

                  {completionSummary.metTarget && (
                    <button
                      type="button"
                      onClick={() => {
                        window.location.href = "/belajar";
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
                    >
                      <span>Lanjut ke Materi Berikutnya</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              )}

              {statusMessage && (
                <p className="mt-3 text-[13px] text-status-warning">
                  {statusMessage}
                </p>
              )}
            </section>

            {/* Quarterly Boss Fight Card (Automatically unlocks every 12 weeks / Q1-Q8) */}
            {isBossFightWeek && (
              <BossFightCard
                quarterNumber={quarterNumber}
                isUnlockedWeek={
                  module.week_number % 12 === 0 || module.week_number === 104
                }
                weekNumber={module.week_number}
              />
            )}

            {/* Main Interactive 6-Block Lesson Stepper (fallback to EditorialMarkdown if legacy) */}
            {interactiveContent ? (
              <InteractiveLessonStepper
                content={interactiveContent}
                moduleTitle={module.title}
              />
            ) : (
              <>
                <article className="mt-5 rounded-xl border border-border-subtle bg-surface p-5 md:p-7">
                  <EditorialMarkdown content={module.content_markdown} />
                </article>
                <WritingEvaluatorPanel
                  moduleTitle={module.title}
                  defaultExpanded={module.skill_focus === "writing"}
                />
              </>
            )}

            {/* Auto-Quiz Panel (Available during 15-min session OR after completion) */}
            {quizOpen && (
              <AutoQuizPanel
                sessionId={completedSessionId ?? sessionId}
                moduleId={module.id}
                moduleTitle={module.title}
                moduleContent={aiContextText}
                skillFocus={module.skill_focus}
                onNextModule={
                  completionSummary?.metTarget
                    ? () => {
                        window.location.href = "/belajar";
                      }
                    : undefined
                }
              />
            )}
          </div>

          {/* RIGHT COLUMN (Desktop Sticky Panel) — Real-Time Calibration + Inline AI Tutor */}
          <aside
            aria-label="Panel Progres dan AI Tutor"
            className="hidden lg:sticky lg:top-[64px] lg:flex lg:h-[calc(100dvh-80px)] lg:flex-col lg:gap-3 lg:overflow-hidden"
          >
            {/* Real-Time Progress & Remaining Materials Card */}
            <section className="shrink-0 rounded-xl border border-border-subtle bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2 text-[12px] text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                  <Calendar
                    className="h-3.5 w-3.5 text-accent-primary"
                    strokeWidth={1.75}
                  />
                  {todayDateLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-accent-primary">
                  <Flame className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {liveStreak}h
                </span>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-[11.5px] text-ink-secondary">
                    Sisa Kurikulum (Target 2 Tahun)
                  </p>
                  <p className="tabular-timer mt-0.5 text-[20px] font-medium text-ink-primary">
                    {remainingMaterials}{" "}
                    <span className="font-sans text-[12.5px] font-normal text-ink-secondary">
                      materi tersisa
                    </span>
                  </p>
                </div>
                <span className="tabular-timer text-[12px] font-medium text-accent-primary">
                  {liveCompletedTotal}/{TOTAL_CURRICULUM_MATERIALS}
                </span>
              </div>

              {/* Thin 3px Overall Progress Bar */}
              <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full bg-accent-primary transition-all duration-150 ease-out"
                  style={{ width: `${Math.max(1, overallProgressPct)}%` }}
                />
              </div>

              {/* Today's Pace Metrics (Time & Modules Completed Today) */}
              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-border-subtle pt-2.5 text-[12px]">
                <div className="rounded-lg bg-canvas px-2.5 py-1.5">
                  <p className="text-ink-secondary">Waktu Hari Ini</p>
                  <p className="tabular-timer mt-0.5 font-medium text-ink-primary">
                    {liveTodayMinutes} menit
                  </p>
                </div>
                <div className="rounded-lg bg-canvas px-2.5 py-1.5">
                  <p className="text-ink-secondary">Materi Hari Ini</p>
                  <p className="tabular-timer mt-0.5 font-medium text-accent-primary">
                    {liveTodayModules} selesai
                  </p>
                </div>
              </div>
            </section>

            {/* Inline AI Tutor Side-by-Side (Always fits viewport, input pinned at bottom) */}
            <AiTutorDrawer
              open={true}
              mode="inline"
              moduleTitle={module.title}
              moduleContent={aiContextText}
              recentErrorsCount={recentErrorsCount}
              className="min-h-0 flex-1"
            />
          </aside>
        </div>
      </div>

      {/* Early Finish Lock / Confirmation Modal (< 15 minutes) */}
      {showEarlyConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/30 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="early-finish-title"
        >
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6">
            <div className="flex items-center gap-2 text-[13px] font-medium text-status-warning">
              <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
              <span>Standar 15 Menit Belum Tercapai</span>
            </div>

            <h2 id="early-finish-title" className="mt-2">
              Baru berjalan {elapsedMinutes} menit. Yakin mau berhenti sebelum
              target 15 menit tercapai?
            </h2>

            <p className="mt-2 text-[14px] text-ink-secondary">
              Sisa waktu{" "}
              <span className="tabular-timer font-medium text-ink-primary">
                {formatStudyTime(Math.max(0, TARGET_SECONDS - elapsedSeconds))}
              </span>{" "}
              lagi (termasuk kuis 5 soal). Materi dan streak hanya ditandai
              selesai bila durasi mencapai minimal 15 menit penuh.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
              <button
                type="button"
                onClick={() => setShowEarlyConfirmModal(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-accent-primary px-4 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
              >
                Lanjut Belajar
              </button>
              <button
                type="button"
                onClick={() => void finalizeSession(true)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-border-subtle bg-canvas px-4 text-[14px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              >
                Tetap Berhenti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restart Material Confirmation Modal */}
      {showRestartConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/30 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-material-title"
        >
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6">
            <div className="flex items-center gap-2 text-[13px] font-medium text-accent-primary">
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              <span>Mulai Ulang Materi {materialIndex}</span>
            </div>

            <h2 id="restart-material-title" className="mt-2">
              Ulangi pembelajaran dari Materi {materialIndex} dari 00:00?
            </h2>

            <p className="mt-2 text-[14px] text-ink-secondary">
              Timer akan dikembalikan ke{" "}
              <span className="tabular-timer font-medium text-ink-primary">
                00:00
              </span>{" "}
              dan posisi materi aktifmu akan dikembalikan ke{" "}
              <strong>Materi {materialIndex}</strong> agar kamu bisa belajar
              ulang dengan tenang. Streak harian yang sudah didapat hari ini
              tetap aman.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
              <button
                type="button"
                onClick={() => void handleRestartFromMaterial()}
                disabled={resettingSession}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-accent-primary px-4 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
              >
                {resettingSession && (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                )}
                <span>Ya, Mulai Ulang</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRestartConfirmModal(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-border-subtle bg-canvas px-4 text-[14px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile / Tablet Slide-Over AI Tutor Drawer */}
      <AiTutorDrawer
        open={tutorOpen}
        mode="drawer"
        onClose={() => setTutorOpen(false)}
        moduleTitle={module.title}
        moduleContent={aiContextText}
        recentErrorsCount={recentErrorsCount}
      />
    </div>
  );
}
