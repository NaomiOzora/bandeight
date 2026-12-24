"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Loader2,
  PenLine,
  Send,
} from "lucide-react";
import type { WritingEvaluationResult } from "@/app/api/writing/evaluate/route";

interface WritingEvaluatorPanelProps {
  moduleTitle: string;
  defaultExpanded?: boolean;
}

export function WritingEvaluatorPanel({
  moduleTitle,
  defaultExpanded = false,
}: WritingEvaluatorPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [taskType, setTaskType] = useState<"micro_writing" | "task1" | "task2">(
    "micro_writing"
  );
  const [essayText, setEssayText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WritingEvaluationResult | null>(null);

  const wordCount = essayText.trim()
    ? essayText.trim().split(/\s+/).filter(Boolean).length
    : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (wordCount < 15) {
      setError("Tulis minimal 15 kata dalam bahasa Inggris untuk dievaluasi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/writing/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType,
          promptText: moduleTitle,
          essayText,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as WritingEvaluationResult & {
        error?: string;
      };

      if (!res.ok || typeof data.overall_band !== "number") {
        setError(data.error || "Gagal mengevaluasi tulisan.");
        return;
      }

      setResult(data);
    } catch {
      setError("Koneksi gagal saat menghubungi Strict Writing Examiner.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Strict IELTS Writing Examiner"
      className="mt-6 overflow-hidden rounded-xl border border-border-subtle bg-surface"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-accent-primary">
            <PenLine className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Strict IELTS Writing Examiner</span>
          </div>
          <p className="mt-0.5 text-[13.5px] text-ink-secondary">
            Uji paragraf atau esaimu dengan kalibrasi penguji ketat (Asli vs
            Band 7.0 vs Band 8.0+).
          </p>
        </div>

        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-secondary" strokeWidth={1.75} />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-secondary" strokeWidth={1.75} />
        )}
      </button>

      {expanded && (
        <div className="border-t border-border-subtle p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="writing-task-type"
                  className="text-[13px] text-ink-secondary"
                >
                  Format:
                </label>
                <select
                  id="writing-task-type"
                  value={taskType}
                  onChange={(e) =>
                    setTaskType(
                      e.target.value as "micro_writing" | "task1" | "task2"
                    )
                  }
                  className="min-h-[44px] rounded-lg border border-border-subtle bg-canvas px-3 text-[13.5px] text-ink-primary focus:border-accent-primary focus:outline-none"
                >
                  <option value="micro_writing">Micro-Writing (1 Paragraf)</option>
                  <option value="task1">IELTS Writing Task 1 (150+ kata)</option>
                  <option value="task2">IELTS Writing Task 2 (250+ kata)</option>
                </select>
              </div>

              <span className="font-mono text-[12.5px] tabular-nums text-ink-secondary">
                {wordCount} kata
              </span>
            </div>

            <textarea
              rows={6}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Tulis paragraf atau esai Academic English di sini untuk dikoreksi ketat sesuai rubrik Band 8.0..."
              disabled={submitting}
              className="w-full rounded-lg border border-border-subtle bg-canvas p-3.5 text-[15px] leading-[1.7] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none disabled:opacity-60"
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || wordCount < 15}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.75} />
                )}
                <span>
                  {submitting ? "Mengevaluasi (Rubrik Ketat)..." : "Evaluasi Writing"}
                </span>
              </button>
            </div>
          </form>

          {result && (
            <div className="mt-6 space-y-5 border-t border-border-subtle pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] text-ink-secondary">
                    Estimasi Writing Band (Strict Calibration)
                  </p>
                  <p className="tabular-timer mt-0.5 text-[24px] font-medium text-accent-primary">
                    Band {result.overall_band.toFixed(1)}
                  </p>
                </div>

                {result.saved_error_logs > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>
                      {result.saved_error_logs} pola error masuk Error Log (+3h)
                    </span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    label: "Task Response",
                    val: result.criteria.task_achievement_response,
                  },
                  {
                    label: "Coherence & Cohesion",
                    val: result.criteria.coherence_cohesion,
                  },
                  {
                    label: "Lexical Resource",
                    val: result.criteria.lexical_resource,
                  },
                  {
                    label: "Grammar Accuracy",
                    val: result.criteria.grammatical_range_accuracy,
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-border-subtle bg-canvas p-3"
                  >
                    <p className="text-[11.5px] text-ink-secondary">{c.label}</p>
                    <p className="tabular-timer mt-1 text-[18px] font-medium text-ink-primary">
                      {c.val.toFixed(1)}
                    </p>
                  </div>
                ))}
              </div>

              <p className="rounded-lg border border-border-subtle bg-subtle p-3.5 text-[13.5px] leading-relaxed text-ink-primary">
                {result.summary_id}
              </p>

              {/* Mandatory 3-Column Comparison Table */}
              {result.sentence_comparisons.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-[16.5px] font-medium text-ink-primary">
                    Tabel Perbandingan Kalimat (Asli vs Band 7.0 vs Band 8.0+)
                  </h3>

                  <div className="overflow-x-auto rounded-lg border border-border-subtle">
                    <table className="w-full border-collapse text-left text-[13px]">
                      <thead className="border-b border-border-subtle bg-subtle text-ink-secondary">
                        <tr>
                          <th className="px-3 py-2.5 font-medium">
                            Kalimat Aslimu
                          </th>
                          <th className="px-3 py-2.5 font-medium">
                            Band 7.0 (Natural)
                          </th>
                          <th className="px-3 py-2.5 font-medium">
                            Upgrade Band 8.0+ (C1)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle bg-canvas">
                        {result.sentence_comparisons.map((row, idx) => (
                          <tr key={`${row.category}-${idx}`}>
                            <td className="px-3 py-3 align-top text-status-error">
                              <span className="mb-1 block font-mono text-[11px] text-ink-secondary">
                                {row.category}
                              </span>
                              {row.original_sentence}
                              <p className="mt-2 text-[12px] text-ink-secondary">
                                {row.explanation_id}
                              </p>
                            </td>
                            <td className="px-3 py-3 align-top text-ink-primary">
                              {row.band7_natural}
                            </td>
                            <td className="px-3 py-3 align-top font-medium text-accent-primary">
                              {row.band8_upgrade}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-accent-primary/30 bg-accent-soft p-3.5 text-[13.5px] text-accent-primary">
                <span className="font-medium">Fokus Perbaikan: </span>
                {result.actionable_tip_id}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

