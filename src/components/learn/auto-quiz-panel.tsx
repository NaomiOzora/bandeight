"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookCheck,
  CheckCircle2,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  QuizQuestion,
  QuizSubmitResponse,
} from "@/types/learn";

interface AutoQuizPanelProps {
  sessionId: string | null;
  moduleId: string;
  moduleTitle: string;
  moduleContent: string;
  skillFocus: string;
  onClose?: () => void;
  onNextModule?: () => void;
}

const QUESTION_TYPE_LABELS: Record<QuizQuestion["type"], string> = {
  multiple_choice: "Pilihan Ganda",
  sentence_correction: "Perbaikan Kalimat",
  micro_writing: "Micro-Writing",
};

export function AutoQuizPanel({
  sessionId,
  moduleId,
  moduleTitle,
  moduleContent,
  skillFocus,
  onClose,
  onNextModule,
}: AutoQuizPanelProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);

  const loadQuiz = useCallback(async () => {
    setLoadingQuiz(true);
    setError(null);
    setResult(null);
    setAnswers({});

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleTitle,
          moduleContent,
          skillFocus,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        questions?: QuizQuestion[];
        error?: string;
      };

      if (!res.ok || !data.questions || data.questions.length === 0) {
        setError(data.error || "Gagal membuat soal kuis otomatis.");
        return;
      }

      setQuestions(data.questions);
    } catch {
      setError("Gagal terhubung ke layanan pembuat kuis.");
    } finally {
      setLoadingQuiz(false);
    }
  }, [moduleTitle, moduleContent, skillFocus]);

  useEffect(() => {
    void loadQuiz();
  }, [loadQuiz]);

  const answeredCount = questions.filter(
    (q) => (answers[q.id] ?? "").trim().length > 0
  ).length;

  async function handleSubmitQuiz() {
    if (submitting || questions.length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          moduleId,
          moduleTitle,
          questions,
          answers: questions.map((q) => ({
            question_id: q.id,
            user_answer: answers[q.id] ?? "",
          })),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as QuizSubmitResponse & {
        error?: string;
      };

      if (!res.ok || !Array.isArray(data.items)) {
        setError(data.error || "Gagal mengoreksi jawaban kuis.");
        return;
      }

      setResult(data);
    } catch {
      setError("Koneksi terputus saat mengoreksi kuis. Coba kirim ulang.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Kuis Otomatis Pasca Sesi"
      className="mt-6 rounded-xl border border-border-subtle bg-surface p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-medium text-accent-primary">
            <BookCheck className="h-4 w-4" strokeWidth={1.75} />
            <span>Kuis Otomatis · 5 Soal</span>
          </div>
          <h2 className="mt-1">Kunci Pemahaman Sesi Hari Ini</h2>
        </div>

        {!loadingQuiz && !result && (
          <span className="font-mono text-[13px] tabular-nums text-ink-secondary">
            Terjawab {answeredCount}/{questions.length}
          </span>
        )}
      </div>

      {/* Loading State */}
      {loadingQuiz && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Loader2
            className="h-5 w-5 animate-spin text-accent-primary"
            strokeWidth={1.75}
          />
          <p className="mt-3 text-[14.5px] font-medium text-ink-primary">
            Menyusun 5 soal sesuai modul hari ini...
          </p>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Menggabungkan pilihan ganda, perbaikan kalimat, dan micro-writing.
          </p>
        </div>
      )}

      {/* Error State */}
      {!loadingQuiz && error && (
        <div className="mt-4 space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-status-error/40 bg-subtle p-4 text-[13.5px] text-status-error"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.75}
            />
            <span>{error}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadQuiz()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
              <span>Coba Muat Ulang Kuis</span>
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              >
                Kembali ke Materi
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active Quiz Questions */}
      {!loadingQuiz && !error && !result && questions.length > 0 && (
        <div className="mt-5 space-y-6">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-lg border border-border-subtle bg-canvas p-4 md:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-secondary">
                <span className="font-mono font-medium tabular-nums text-ink-primary">
                  Soal {idx + 1} / {questions.length}
                </span>
                <span className="rounded bg-subtle px-2 py-0.5 font-medium">
                  {QUESTION_TYPE_LABELS[q.type]}
                </span>
              </div>

              <p className="mt-2 text-[13px] text-ink-secondary">
                {q.instruction_id}
              </p>
              <p className="mt-2 font-serif text-[16.5px] leading-relaxed text-ink-primary">
                {q.prompt_en}
              </p>

              {q.type === "multiple_choice" ? (
                <div className="mt-4 space-y-2">
                  {q.options.map((option) => {
                    const selected = answers[q.id] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: option }))
                        }
                        className={cn(
                          "flex min-h-[44px] w-full items-center rounded-lg border px-3.5 py-2.5 text-left text-[14.5px] transition-colors duration-150 ease-out cursor-pointer",
                          selected
                            ? "border-accent-primary bg-accent-soft font-medium text-accent-primary"
                            : "border-border-subtle bg-surface text-ink-primary hover:bg-subtle"
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4">
                  <textarea
                    rows={3}
                    value={answers[q.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Tulis kalimat bahasa Inggris akademismu di sini..."
                    className="min-h-[88px] w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-[15px] leading-relaxed text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
                  />
                </div>
              )}
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <p className="text-[13px] text-ink-secondary">
              Setiap jawaban keliru otomatis masuk ke Error Log (+3 hari).
            </p>
            <button
              type="button"
              onClick={() => void handleSubmitQuiz()}
              disabled={submitting || answeredCount < questions.length}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              )}
              <span>
                {submitting ? "Mengoreksi Jawaban..." : "Periksa & Simpan Skor"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Graded Result Report */}
      {result && (
        <div className="mt-5 space-y-5">
          {/* Score Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-canvas p-4">
            <div>
              <p className="text-[13px] text-ink-secondary">Skor Kuis Materi Ini</p>
              <p className="tabular-timer mt-0.5 text-[24px] font-medium text-ink-primary">
                {result.score} / {result.total_questions}
              </p>
              <p className="mt-1 text-[12px] text-ink-secondary">
                {result.is_first_attempt
                  ? "Percobaan pertama · Tercatat ke nilai Rapor Mingguan"
                  : "Mode perbaikan · Latihan ulang tidak mengubah nilai Rapor"}
              </p>
            </div>

            <div className="text-right text-[13px]">
              {result.score === result.total_questions ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-3 py-1.5 font-medium text-accent-primary">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  <span>Error-free! Tidak ada error log baru.</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-subtle px-3 py-1.5 text-ink-primary">
                  <AlertCircle
                    className="h-4 w-4 text-status-warning"
                    strokeWidth={1.75}
                  />
                  <span>
                    {result.persisted
                      ? `${result.saved_error_logs} kesalahan masuk Error Log (+3 hari)`
                      : `${result.total_questions - result.score} pola kesalahan terdeteksi`}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Per-Question Breakdown */}
          <div className="space-y-3">
            {result.items.map((item, idx) => (
              <div
                key={item.question_id}
                className="rounded-lg border border-border-subtle bg-canvas p-4 text-[14px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] tabular-nums text-ink-secondary">
                    Soal {idx + 1} · {item.error_category}
                  </span>
                  {item.is_correct ? (
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Tepat</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-status-error">
                      <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Perlu Perbaikan</span>
                    </span>
                  )}
                </div>

                <p className="mt-2 font-serif text-[15.5px] text-ink-primary">
                  {item.prompt_en}
                </p>

                <div className="mt-3 space-y-1.5 rounded-md border border-border-subtle bg-surface p-3 text-[13.5px]">
                  <p>
                    <span className="font-medium text-ink-secondary">
                      Jawabanmu:{" "}
                    </span>
                    <span
                      className={
                        item.is_correct
                          ? "text-accent-primary"
                          : "text-status-error"
                      }
                    >
                      {item.user_answer}
                    </span>
                  </p>
                  {!item.is_correct && (
                    <p>
                      <span className="font-medium text-ink-secondary">
                        Perbaikan Band 8.0:{" "}
                      </span>
                      <span className="font-medium text-accent-primary">
                        {item.corrected_sentence}
                      </span>
                    </p>
                  )}
                </div>

                <p className="mt-2.5 text-[13px] leading-relaxed text-ink-secondary">
                  {item.explanation_id}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadQuiz()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
                <span>Latihan 5 Soal Baru</span>
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                >
                  Kembali ke Materi
                </button>
              )}
            </div>

            {onNextModule && (
              <button
                type="button"
                onClick={onNextModule}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
              >
                <span>Lanjut ke Materi Berikutnya</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

