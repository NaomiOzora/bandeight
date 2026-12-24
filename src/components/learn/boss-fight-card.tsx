"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  Send,
  ShieldAlert,
} from "lucide-react";
import { formatStudyTime } from "@/components/layout/sticky-study-header";
import { EditorialMarkdown } from "@/components/learn/editorial-markdown";
import { getBossFightBlueprint } from "@/lib/study/boss-fight-config";

interface BossFightCardProps {
  quarterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  isUnlockedWeek: boolean;
  weekNumber: number;
}

interface BossFightEvaluation {
  id: string | null;
  persisted: boolean;
  quarter_number: number;
  duration_minutes: number;
  estimated_listening: number | null;
  estimated_reading: number | null;
  estimated_writing: number | null;
  estimated_speaking: number | null;
  overall_estimated_band: number;
  examiner_feedback_markdown: string;
}

export function BossFightCard({
  quarterNumber,
  isUnlockedWeek,
  weekNumber,
}: BossFightCardProps) {
  const blueprint = getBossFightBlueprint(quarterNumber);
  const totalExamSeconds = blueprint.durationMinutes * 60;

  const [examOpen, setExamOpen] = useState(false);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [readingAnswers, setReadingAnswers] = useState("");
  const [writingEssay, setWritingEssay] = useState("");
  const [listeningScoreRaw, setListeningScoreRaw] = useState("");
  const [speakingSummary, setSpeakingSummary] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BossFightEvaluation | null>(null);

  useEffect(() => {
    if (!startedAtMs || result) return;
    const sync = () => {
      setElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000))
      );
    };
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [startedAtMs, result]);

  const remainingSeconds = Math.max(0, totalExamSeconds - elapsedSeconds);
  const essayWordCount = writingEssay.trim()
    ? writingEssay.trim().split(/\s+/).filter(Boolean).length
    : 0;

  function startBossFight() {
    setExamOpen(true);
    setStartedAtMs(Date.now());
    setElapsedSeconds(0);
    setError(null);
    setResult(null);
  }

  async function handleSubmitExam(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const elapsedMinutes = Math.max(
        1,
        Math.round(elapsedSeconds / 60) || blueprint.durationMinutes
      );

      const res = await fetch("/api/boss-fight/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quarterNumber: blueprint.quarterNumber,
          durationMinutes: elapsedMinutes,
          readingAnswers,
          writingEssay,
          listeningScoreRaw: listeningScoreRaw
            ? Number(listeningScoreRaw)
            : null,
          speakingSummary,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as BossFightEvaluation & {
        error?: string;
      };

      if (!res.ok || typeof data.overall_estimated_band !== "number") {
        setError(data.error || "Gagal menyimpan dan menilai Quarterly Boss Fight.");
        return;
      }

      setResult(data);
    } catch {
      setError("Koneksi terputus saat menilai Boss Fight.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Quarterly Boss Fight"
      className="mt-6 rounded-xl border border-accent-primary/40 bg-surface p-5 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-accent-primary">
            <Award className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>
              {isUnlockedWeek
                ? `Quarterly Boss Fight Terbuka · Minggu ${weekNumber}`
                : `Evaluasi Kuartal ${quarterNumber} (Terjadwal Minggu ${blueprint.unlockWeek})`}
            </span>
          </div>
          <h2 className="mt-1.5">{blueprint.title}</h2>
          <p className="mt-1 text-[13.5px] text-ink-secondary">
            {blueprint.scopeDescriptionId}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-3 py-1.5 font-mono text-[12.5px] tabular-nums text-ink-primary">
          <Clock className="h-3.5 w-3.5 text-accent-primary" strokeWidth={1.75} />
          {blueprint.durationMinutes} menit
        </span>
      </div>

      {!examOpen && !result && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <p className="text-[13px] text-ink-secondary">
            Hasil disimpan ke <code className="font-mono">boss_fight_results</code>{" "}
            dan ditampilkan pada grafik Band Score di halaman Progres.
          </p>
          <button
            type="button"
            onClick={startBossFight}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-4 w-4" strokeWidth={1.75} />
            <span>Mulai Boss Fight Kuartal {quarterNumber}</span>
          </button>
        </div>
      )}

      {examOpen && !result && (
        <form
          onSubmit={handleSubmitExam}
          className="mt-5 space-y-5 border-t border-border-subtle pt-5"
        >
          {/* Countdown Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-canvas p-3.5">
            <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <ShieldAlert
                className="h-4 w-4 text-status-warning"
                strokeWidth={1.75}
              />
              <span>Mode Ujian Terukur · Tahun {blueprint.year}</span>
            </div>
            <span className="tabular-timer text-[16px] font-medium text-ink-primary">
              Sisa {formatStudyTime(remainingSeconds)}
            </span>
          </div>

          {/* Section 1: Reading Passage */}
          <div className="space-y-3 rounded-lg border border-border-subtle bg-canvas p-4">
            <h3 className="font-serif text-[16px] font-medium text-ink-primary">
              Bagian 1 · Academic Reading Passage
            </h3>
            <blockquote className="rounded-r-lg border-l-2 border-accent-primary bg-surface px-4 py-3 text-[14.5px] leading-[1.7] text-ink-primary">
              {blueprint.readingPassageEn}
            </blockquote>
            <ul className="space-y-1 text-[13.5px] text-ink-primary">
              {blueprint.readingQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <textarea
              rows={4}
              value={readingAnswers}
              onChange={(e) => setReadingAnswers(e.target.value)}
              placeholder="Tulis jawaban Reading (1, 2, 3) secara singkat dan akurat di sini..."
              disabled={submitting}
              className="w-full rounded-lg border border-border-subtle bg-surface p-3 text-[14.5px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
            />
          </div>

          {/* Section 2: Writing Task 2 */}
          <div className="space-y-2.5 rounded-lg border border-border-subtle bg-canvas p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-[16px] font-medium text-ink-primary">
                Bagian 2 · Timed Writing Task 2
              </h3>
              <span className="font-mono text-[12px] tabular-nums text-ink-secondary">
                {essayWordCount} / {blueprint.minWordsTarget}+ kata
              </span>
            </div>
            <p className="text-[14px] text-ink-primary">
              {blueprint.writingPromptEn}
            </p>
            <textarea
              rows={8}
              value={writingEssay}
              onChange={(e) => setWritingEssay(e.target.value)}
              placeholder="Tulis esai IELTS Academic Task 2 kamu (target minimal 250 kata)..."
              disabled={submitting}
              className="w-full rounded-lg border border-border-subtle bg-surface p-3.5 text-[15px] leading-[1.7] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
            />
          </div>

          {/* Year 2 Optional Listening & Speaking Full Sim Inputs */}
          {blueprint.includeListeningSpeakingNotes && (
            <div className="grid gap-3 rounded-lg border border-border-subtle bg-canvas p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bf-listening"
                  className="mb-1 block text-[13px] font-medium text-ink-primary"
                >
                  Skor Listening Simulasi (0–40)
                </label>
                <input
                  id="bf-listening"
                  type="number"
                  min={0}
                  max={40}
                  value={listeningScoreRaw}
                  onChange={(e) => setListeningScoreRaw(e.target.value)}
                  placeholder="Contoh: 35"
                  className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-[14px] text-ink-primary focus:border-accent-primary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="bf-speaking"
                  className="mb-1 block text-[13px] font-medium text-ink-primary"
                >
                  Ringkasan / Transkrip Speaking Part 1–3
                </label>
                <input
                  id="bf-speaking"
                  type="text"
                  value={speakingSummary}
                  onChange={(e) => setSpeakingSummary(e.target.value)}
                  placeholder="Tempel ringkasan hasil latihan Speaking"
                  className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-surface px-3 text-[14px] text-ink-primary focus:border-accent-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setExamOpen(false)}
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] text-ink-primary hover:bg-subtle cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Send className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>
                {submitting
                  ? "Menilai Boss Fight (Gemini 2.5 Pro)..."
                  : "Serahkan & Simpan Hasil"}
              </span>
            </button>
          </div>
        </form>
      )}

      {result && (
        <div className="mt-5 space-y-4 border-t border-border-subtle pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12.5px] text-ink-secondary">
                Estimasi Overall Band · Kuartal {result.quarter_number}
              </p>
              <p className="tabular-timer mt-0.5 text-[26px] font-medium text-accent-primary">
                Band {result.overall_estimated_band.toFixed(1)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent-primary">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>
                {result.persisted
                  ? "Tersimpan di boss_fight_results"
                  : "Evaluasi selesai (mode lokal)"}
              </span>
            </span>
          </div>

          <div className="rounded-lg border border-border-subtle bg-canvas p-4">
            <EditorialMarkdown
              content={result.examiner_feedback_markdown}
              compact
            />
          </div>
        </div>
      )}
    </section>
  );
}

