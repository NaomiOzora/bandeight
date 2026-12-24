"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  Layers,
  Loader2,
  Lock,
  PenLine,
  Send,
  Target,
  XCircle,
} from "lucide-react";
import type { WritingEvaluationResult } from "@/app/api/writing/evaluate/route";
import { cn } from "@/lib/utils";
import type { InteractiveModuleContent } from "@/types/interactive-module";

interface InteractiveLessonStepperProps {
  content: InteractiveModuleContent;
  moduleTitle: string;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "to",
  "of",
  "in",
  "on",
  "for",
  "with",
  "by",
  "and",
  "or",
]);

/**
 * Smart collocation matcher: checks if all significant words (or their 5-char stems)
 * of a required target phrase appear in the user's paragraph.
 * Example: "alleviate congestion" matches "alleviate chronic traffic congestion".
 */
function matchesTargetPhrase(text: string, target: string): boolean {
  const lowerText = text.toLowerCase();
  const lowerTarget = target.toLowerCase().trim();
  if (!lowerTarget) return false;
  if (lowerText.includes(lowerTarget)) return true;

  const words = lowerTarget
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w));

  if (words.length === 0) return lowerText.includes(lowerTarget);

  return words.every((word) => {
    const stem = word.length > 5 ? word.slice(0, word.length - 1) : word;
    return lowerText.includes(stem);
  });
}

function normalizeForComparison(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const TABS = [
  { id: 0, code: "01", label: "Teori & Komparasi" },
  { id: 1, code: "02", label: "Metode Penulisan" },
  { id: 2, code: "03", label: "Drill Cepat (Lv 1–2)" },
  { id: 3, code: "04", label: "Praktik & Band 8.5" },
] as const;

export function InteractiveLessonStepper({
  content,
  moduleTitle,
}: InteractiveLessonStepperProps) {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2 | 3>(0);

  // Level 1 Recognition state
  const [l1Selected, setL1Selected] = useState<Record<string, string>>({});

  // Level 2 Error Spotting state
  const [l2Inputs, setL2Inputs] = useState<Record<string, string>>({});
  const [l2Checked, setL2Checked] = useState<Record<string, boolean>>({});
  const [l2ShowHints, setL2ShowHints] = useState<Record<string, boolean>>({});

  // Level 3 Production state
  const [l3Essay, setL3Essay] = useState("");
  const [l3Submitting, setL3Submitting] = useState(false);
  const [l3Error, setL3Error] = useState<string | null>(null);
  const [l3Result, setL3Result] = useState<WritingEvaluationResult | null>(
    null
  );

  // Block 6 Model Answer unlock state
  const [modelUnlocked, setModelUnlocked] = useState(false);

  const l1Items = content.interactive_drills.level_1_recognition;
  const l2Items = content.interactive_drills.level_2_error_spotting;
  const l3Prompt = content.interactive_drills.level_3_production;

  const l1AnsweredCount = l1Items.filter((q) => Boolean(l1Selected[q.id])).length;
  const l1CorrectCount = l1Items.filter(
    (q) => l1Selected[q.id] === q.correct_answer
  ).length;

  const wordCount = useMemo(() => {
    const trimmed = l3Essay.trim();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  }, [l3Essay]);

  const targetMatches = useMemo(() => {
    return l3Prompt.required_targets.map((target) => ({
      target,
      matched: matchesTargetPhrase(l3Essay, target),
    }));
  }, [l3Essay, l3Prompt.required_targets]);

  const matchedTargetsCount = targetMatches.filter((t) => t.matched).length;
  const inWordRange =
    wordCount >= l3Prompt.min_words && wordCount <= l3Prompt.max_words + 25;

  async function handleEvaluateLevel3(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setL3Error(null);

    if (wordCount < 15) {
      setL3Error(
        "Tulis minimal 15 kata dalam bahasa Inggris sebelum meminta penilaian penguji IELTS."
      );
      return;
    }

    setL3Submitting(true);
    try {
      const res = await fetch("/api/writing/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType: "micro_writing",
          promptText: `${moduleTitle} — ${l3Prompt.prompt_id} (Target wajib: ${l3Prompt.required_targets.join(", ")})`,
          essayText: l3Essay,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as WritingEvaluationResult & {
        error?: string;
      };

      if (!res.ok || typeof data.overall_band !== "number") {
        setL3Error(data.error || "Gagal mengevaluasi paragraf.");
        return;
      }

      setL3Result(data);
      setModelUnlocked(true);
    } catch {
      setL3Error("Koneksi gagal saat menghubungi Strict IELTS Examiner.");
    } finally {
      setL3Submitting(false);
    }
  }

  return (
    <section
      aria-label="Modul Belajar Interaktif 6 Blok"
      className="mt-5 space-y-4"
    >
      {/* Meta Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-subtle/60 px-3.5 py-2 text-[12.5px] text-ink-secondary">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-medium text-accent-primary">
            CEFR {content.meta.cefr_level}
          </span>
          <span>·</span>
          <span className="font-mono tabular-nums">
            Target Band {content.meta.target_band}
          </span>
          <span>·</span>
          <span className="font-mono tabular-nums">
            ~{content.meta.estimated_minutes} menit
          </span>
        </div>
        <span className="text-[12px]">6 Blok Wajib Interaktif</span>
      </div>

      {/* 4-Tab Editorial Stepper Bar (44px+ touch targets) */}
      <div
        role="tablist"
        aria-label="Tahapan materi interaktif"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex min-h-[48px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors duration-150 ease-out cursor-pointer",
                active
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-subtle bg-surface text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              <span className="font-mono text-[11px] tabular-nums opacity-80">
                Tahap {tab.code}
              </span>
              <span className="mt-0.5 text-[13px] font-medium leading-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          TAB 1: TEORI & MEKANISME + KOMPARASI BAND 6 vs 8 + JEBAKAN UMUM
         ==================================================================== */}
      {activeTab === 0 && (
        <div className="space-y-5">
          {/* BLOK 1: Teori & Mekanisme Bahasa */}
          <article className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-accent-primary">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} />
              <span>Blok 1 · Teori & Mekanisme Bahasa</span>
            </div>
            <h2 className="mt-2">{content.theory_and_mechanism.heading}</h2>

            <p className="reading-prose mt-3">
              {content.theory_and_mechanism.core_explanation_id}
            </p>

            {/* IELTS Examiner Lens Callout */}
            <div className="mt-4 rounded-r-lg border-l-2 border-accent-primary bg-subtle px-4 py-3 text-[14px]">
              <p className="text-[12px] font-medium text-accent-primary uppercase tracking-wide">
                Lensa Penguji IELTS (Band 8.0+)
              </p>
              <p className="mt-1 leading-relaxed text-ink-primary">
                {content.theory_and_mechanism.ielts_examiner_lens}
              </p>
            </div>

            {/* Key Patterns Grid */}
            <div className="mt-5 space-y-2.5">
              <p className="text-[13px] font-medium text-ink-secondary">
                Pola Inti yang Wajib Dikuasai
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                {content.theory_and_mechanism.key_patterns.map((kp, idx) => (
                  <div
                    key={`${kp.pattern}-${idx}`}
                    className="rounded-lg border border-border-subtle bg-canvas p-3.5 text-[13.5px]"
                  >
                    <p className="font-mono text-[12.5px] font-medium text-accent-primary">
                      {kp.pattern}
                    </p>
                    <p className="mt-1.5 text-[13px] text-ink-secondary">
                      {kp.explanation}
                    </p>
                    <p className="mt-2 border-t border-border-subtle pt-2 font-serif text-[14px] italic text-ink-primary">
                      {kp.example}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* BLOK 2: Komparasi Band 6.0 vs Band 8.0 */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-accent-primary">
              <Layers className="h-4 w-4" strokeWidth={1.75} />
              <span>Blok 2 · Komparasi Band 6.0 vs Band 8.0</span>
            </div>
            <h2 className="mt-2">Perbedaan Kalimat Biasa vs Upgrade Akademik</h2>

            <div className="mt-4 space-y-3">
              {content.band_comparison.map((item, idx) => (
                <div
                  key={`${item.topic_label}-${idx}`}
                  className="overflow-hidden rounded-lg border border-border-subtle bg-canvas"
                >
                  <div className="border-b border-border-subtle bg-subtle/70 px-4 py-2 text-[12.5px] font-medium text-ink-primary">
                    {item.topic_label}
                  </div>
                  <div className="grid divide-y divide-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
                    <div className="p-3.5 text-[14px]">
                      <span className="font-mono text-[11.5px] font-medium text-ink-secondary">
                        BAND 6.0 (BIASA)
                      </span>
                      <p className="mt-1 text-ink-secondary">
                        {item.band_6_sentence}
                      </p>
                    </div>
                    <div className="bg-accent-soft/35 p-3.5 text-[14px]">
                      <span className="font-mono text-[11.5px] font-medium text-accent-primary">
                        BAND 8.0+ (AKADEMIK)
                      </span>
                      <p className="mt-1 font-medium text-ink-primary">
                        {item.band_8_sentence}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-border-subtle px-4 py-2.5 text-[13px] text-ink-secondary">
                    <strong className="font-medium text-ink-primary">
                      Kenapa lebih unggul:{" "}
                    </strong>
                    {item.upgrade_notes_id}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* BLOK 3: Jebakan Umum (Common Traps) */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-status-error">
              <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
              <span>Blok 3 · Jebakan Umum (Penahan Skor Band 6.5–7.0)</span>
            </div>
            <h2 className="mt-2">Kesalahan yang Sering Tidak Disadari</h2>

            <div className="mt-4 space-y-3">
              {content.common_traps.map((trap, idx) => (
                <div
                  key={`${trap.trap_title}-${idx}`}
                  className="rounded-lg border border-border-subtle bg-canvas p-4 text-[14px]"
                >
                  <p className="font-medium text-ink-primary">
                    {trap.trap_title}
                  </p>
                  <div className="mt-2.5 space-y-1.5 rounded-md border border-border-subtle bg-surface p-3 text-[13.5px]">
                    <p className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 font-mono text-[11.5px] font-medium text-status-error">
                        SALAH
                      </span>
                      <span className="text-ink-primary line-through decoration-status-error/70">
                        {trap.wrong_example}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 font-mono text-[11.5px] font-medium text-accent-primary">
                        BENAR
                      </span>
                      <span className="font-medium text-ink-primary">
                        {trap.correct_example}
                      </span>
                    </p>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
                    {trap.why_it_fails_id}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          TAB 2: METODE PENULISAN (BLOK 4)
         ==================================================================== */}
      {activeTab === 1 && (
        <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-accent-primary">
            <Target className="h-4 w-4" strokeWidth={1.75} />
            <span>Blok 4 · Metode Penulisan Step-by-Step</span>
          </div>
          <h2 className="mt-2">{content.writing_method.formula_name}</h2>
          <p className="mt-1.5 text-[14px] text-ink-secondary">
            Ikuti urutan langkah berikut agar paragrafmu kohesif, akademis, dan
            langsung memenuhi kriteria penguji IELTS Band 8.0+.
          </p>

          <div className="mt-5 space-y-3">
            {content.writing_method.steps.map((step) => (
              <div
                key={step.step_number}
                className="flex items-start gap-3.5 rounded-lg border border-border-subtle bg-canvas p-4"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-soft font-mono text-[13px] font-medium tabular-nums text-accent-primary">
                  0{step.step_number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink-primary">
                    {step.step_name}
                  </p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                    {step.instruction_id}
                  </p>
                  {step.target_phrases.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {step.target_phrases.map((phrase) => (
                        <span
                          key={phrase}
                          className="rounded-md border border-accent-primary/25 bg-accent-soft px-2.5 py-1 font-mono text-[12px] text-accent-primary"
                        >
                          {phrase}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 3: DRILL CEPAT (LEVEL 1 RECOGNITION & LEVEL 2 ERROR SPOTTING)
         ==================================================================== */}
      {activeTab === 2 && (
        <div className="space-y-5">
          {/* Level 1: Recognition */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[12px] font-medium text-accent-primary">
                  Blok 5 · Level 1 — Recognition
                </p>
                <h2 className="mt-1">Pilihan Ganda & Isian Cepat</h2>
              </div>
              <span className="rounded-md bg-subtle px-2.5 py-1 font-mono text-[12.5px] tabular-nums text-ink-primary">
                Skor: {l1CorrectCount}/{l1Items.length}
                {l1AnsweredCount < l1Items.length
                  ? ` (${l1AnsweredCount} dijawab)`
                  : ""}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {l1Items.map((q, idx) => {
                const chosen = l1Selected[q.id];
                const answered = Boolean(chosen);
                const isCorrect = chosen === q.correct_answer;

                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-border-subtle bg-canvas p-4"
                  >
                    <p className="font-mono text-[12px] tabular-nums text-ink-secondary">
                      Soal {idx + 1} ·{" "}
                      {q.type === "fill_blank" ? "Isian Singkat" : "Pilihan Ganda"}
                    </p>
                    <p className="mt-1.5 font-serif text-[16px] leading-relaxed text-ink-primary">
                      {q.question}
                    </p>

                    <div className="mt-3 space-y-2">
                      {q.options.map((opt) => {
                        const isThisChosen = chosen === opt;
                        const isThisCorrect = opt === q.correct_answer;

                        let styleClass =
                          "border-border-subtle bg-surface text-ink-primary hover:bg-subtle";
                        if (answered) {
                          if (isThisCorrect) {
                            styleClass =
                              "border-accent-primary bg-accent-soft font-medium text-accent-primary";
                          } else if (isThisChosen && !isThisCorrect) {
                            styleClass =
                              "border-status-error bg-subtle text-status-error";
                          } else {
                            styleClass =
                              "border-border-subtle bg-surface text-ink-secondary opacity-70";
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setL1Selected((prev) => ({
                                ...prev,
                                [q.id]: opt,
                              }))
                            }
                            className={cn(
                              "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-[14px] transition-colors duration-150 ease-out cursor-pointer",
                              styleClass
                            )}
                          >
                            <span>{opt}</span>
                            {answered && isThisCorrect && (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-accent-primary"
                                strokeWidth={1.75}
                              />
                            )}
                            {answered && isThisChosen && !isThisCorrect && (
                              <XCircle
                                className="h-4 w-4 shrink-0 text-status-error"
                                strokeWidth={1.75}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div className="mt-3 rounded-md border border-border-subtle bg-surface p-3 text-[13px]">
                        <p
                          className={cn(
                            "font-medium",
                            isCorrect
                              ? "text-accent-primary"
                              : "text-status-error"
                          )}
                        >
                          {isCorrect ? "Tepat!" : "Belum tepat."}
                        </p>
                        <p className="mt-1 text-ink-secondary">
                          {q.explanation_id}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Level 2: Error Spotting */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <p className="font-mono text-[12px] font-medium text-accent-primary">
              Blok 5 · Level 2 — Error Spotting
            </p>
            <h2 className="mt-1">Temukan & Perbaiki Kesalahan Kalimat</h2>
            <p className="mt-1 text-[13.5px] text-ink-secondary">
              Ketik ulang kalimat yang sudah kamu perbaiki, lalu klik{" "}
              <strong>Cek Jawaban</strong> untuk mencocokkan dengan versi Band
              8.0.
            </p>

            <div className="mt-4 space-y-4">
              {l2Items.map((item, idx) => {
                const userVal = l2Inputs[item.id] ?? "";
                const checked = Boolean(l2Checked[item.id]);
                const hintOpen = Boolean(l2ShowHints[item.id]);
                const exactMatch =
                  checked &&
                  normalizeForComparison(userVal) ===
                    normalizeForComparison(item.corrected_sentence);

                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border-subtle bg-canvas p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="font-mono text-ink-secondary">
                        Latihan {idx + 1}
                      </span>
                      <span className="rounded bg-subtle px-2 py-0.5 font-mono text-status-warning tabular-nums">
                        {item.error_count} kesalahan tersembunyi
                      </span>
                    </div>

                    <p className="rounded-md border border-status-error/30 bg-surface px-3.5 py-2.5 font-serif text-[15.5px] text-ink-primary">
                      {item.faulty_sentence}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setL2ShowHints((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] text-ink-secondary hover:text-ink-primary cursor-pointer"
                      >
                        <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
                        <span>
                          {hintOpen ? "Sembunyikan Petunjuk" : "Lihat Petunjuk"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setL2Inputs((prev) => ({
                            ...prev,
                            [item.id]: item.faulty_sentence,
                          }))
                        }
                        className="inline-flex min-h-[44px] items-center text-[12.5px] font-medium text-accent-primary hover:underline underline-offset-4 cursor-pointer"
                      >
                        Salin kalimat ke kotak edit
                      </button>
                    </div>

                    {hintOpen && (
                      <p className="rounded-md bg-subtle px-3 py-2 text-[13px] text-ink-secondary">
                        Petunjuk: {item.hints_id}
                      </p>
                    )}

                    <textarea
                      rows={3}
                      value={userVal}
                      onChange={(e) =>
                        setL2Inputs((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Tulis versi perbaikan kalimat Band 8.0 di sini..."
                      className="w-full rounded-lg border border-border-subtle bg-surface p-3 text-[14.5px] leading-relaxed text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
                    />

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setL2Checked((prev) => ({ ...prev, [item.id]: true }))
                        }
                        disabled={!userVal.trim()}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                        <span>Cek Jawaban</span>
                      </button>
                    </div>

                    {checked && (
                      <div className="space-y-2 rounded-md border border-border-subtle bg-surface p-3.5 text-[13.5px]">
                        <p
                          className={cn(
                            "font-medium",
                            exactMatch
                              ? "text-accent-primary"
                              : "text-ink-primary"
                          )}
                        >
                          {exactMatch
                            ? "Sempurna! Perbaikanmu persis sama dengan kunci Band 8.0."
                            : "Bandingkan perbaikanmu dengan kunci Band 8.0 berikut:"}
                        </p>
                        <p className="font-medium text-accent-primary">
                          {item.corrected_sentence}
                        </p>
                        <p className="text-[13px] text-ink-secondary">
                          {item.explanation_id}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          TAB 4: PRAKTIK PRODUKSI (LEVEL 3) & MODEL ANSWER BAND 8.5 (BLOK 6)
         ==================================================================== */}
      {activeTab === 3 && (
        <div className="space-y-5">
          {/* Level 3: Production + Auto-Target Checklist + Strict IELTS Examiner */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-accent-primary">
                  <PenLine className="h-4 w-4" strokeWidth={1.75} />
                  <span>Blok 5 · Level 3 — Production (Strict Examiner)</span>
                </div>
                <h2 className="mt-1">Tulis Paragraf Akademikmu</h2>
              </div>

              <span
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-[12.5px] tabular-nums",
                  inWordRange
                    ? "border-accent-primary/40 bg-accent-soft font-medium text-accent-primary"
                    : "border-border-subtle bg-canvas text-ink-secondary"
                )}
              >
                {wordCount} / {l3Prompt.min_words}–{l3Prompt.max_words} kata
              </span>
            </div>

            <p className="reading-prose mt-3 text-[14.5px]">
              {l3Prompt.prompt_id}
            </p>

            {/* Auto-Detecting Required Targets Checklist */}
            {targetMatches.length > 0 && (
              <div className="mt-4 rounded-lg border border-border-subtle bg-canvas p-3.5">
                <div className="flex items-center justify-between text-[12.5px] text-ink-secondary">
                  <span className="font-medium text-ink-primary">
                    Checklist Target Frasa / Pola (Otomatis Terdeteksi)
                  </span>
                  <span className="font-mono tabular-nums text-accent-primary">
                    {matchedTargetsCount}/{targetMatches.length} dipakai
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {targetMatches.map(({ target, matched }) => (
                    <span
                      key={target}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] transition-colors duration-150 ease-out",
                        matched
                          ? "border-accent-primary/40 bg-accent-soft font-medium text-accent-primary"
                          : "border-border-subtle bg-surface text-ink-secondary"
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          "h-3.5 w-3.5",
                          matched ? "opacity-100" : "opacity-30"
                        )}
                        strokeWidth={1.75}
                      />
                      <span>{target}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 4 Official IELTS Rubric Chips */}
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11.5px] text-ink-secondary">
              {l3Prompt.rubric_focus.map((r) => (
                <span
                  key={r}
                  className="rounded bg-subtle px-2 py-0.5 font-medium"
                >
                  {r}
                </span>
              ))}
            </div>

            <form onSubmit={handleEvaluateLevel3} className="mt-4 space-y-3">
              <textarea
                rows={7}
                value={l3Essay}
                onChange={(e) => setL3Essay(e.target.value)}
                placeholder="Tulis paragraf Academic English kamu di sini mengikuti langkah di Tab 2 (Metode Penulisan)..."
                disabled={l3Submitting}
                className="w-full rounded-lg border border-border-subtle bg-canvas p-3.5 text-[15px] leading-[1.7] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none disabled:opacity-60"
              />

              {l3Error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span>{l3Error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] text-ink-secondary">
                  Dinilai ketat dengan 4 kriteria resmi IELTS & otomatis membuka
                  Model Answer Band {content.model_answer.band_score}.
                </p>
                <button
                  type="submit"
                  disabled={l3Submitting || wordCount < 15}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                >
                  {l3Submitting ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      strokeWidth={1.75}
                    />
                  ) : (
                    <Send className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  <span>
                    {l3Submitting ? "Menilai Jawaban..." : "Nilai Jawaban Saya"}
                  </span>
                </button>
              </div>
            </form>

            {/* Strict Examiner Result */}
            {l3Result && (
              <div className="mt-6 space-y-4 border-t border-border-subtle pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] text-ink-secondary">
                      Estimasi Band Score (4 Kriteria Resmi IELTS)
                    </p>
                    <p className="tabular-timer mt-0.5 text-[24px] font-medium text-accent-primary">
                      Band {l3Result.overall_band.toFixed(1)}
                    </p>
                  </div>
                  {l3Result.saved_error_logs > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>
                        {l3Result.saved_error_logs} error dicatat ke Error Log
                        (+3h)
                      </span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    {
                      label: "Task Response",
                      val: l3Result.criteria.task_achievement_response,
                    },
                    {
                      label: "Coherence & Cohesion",
                      val: l3Result.criteria.coherence_cohesion,
                    },
                    {
                      label: "Lexical Resource",
                      val: l3Result.criteria.lexical_resource,
                    },
                    {
                      label: "Grammar Accuracy",
                      val: l3Result.criteria.grammatical_range_accuracy,
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-lg border border-border-subtle bg-canvas p-3"
                    >
                      <p className="text-[11.5px] text-ink-secondary">
                        {c.label}
                      </p>
                      <p className="tabular-timer mt-1 text-[18px] font-medium text-ink-primary">
                        {c.val.toFixed(1)}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="rounded-lg border border-border-subtle bg-subtle p-3.5 text-[13.5px] leading-relaxed text-ink-primary">
                  {l3Result.summary_id}
                </p>

                {l3Result.sentence_comparisons.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-border-subtle">
                    <table className="w-full border-collapse text-left text-[13px]">
                      <thead className="border-b border-border-subtle bg-subtle text-ink-secondary">
                        <tr>
                          <th className="px-3 py-2 font-medium">Aslimu</th>
                          <th className="px-3 py-2 font-medium">Band 7.0</th>
                          <th className="px-3 py-2 font-medium">
                            Upgrade Band 8.0+
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle bg-canvas">
                        {l3Result.sentence_comparisons.map((row, idx) => (
                          <tr key={`${row.category}-${idx}`}>
                            <td className="px-3 py-2.5 align-top text-status-error">
                              {row.original_sentence}
                              <p className="mt-1.5 text-[12px] text-ink-secondary">
                                {row.explanation_id}
                              </p>
                            </td>
                            <td className="px-3 py-2.5 align-top text-ink-primary">
                              {row.band7_natural}
                            </td>
                            <td className="px-3 py-2.5 align-top font-medium text-accent-primary">
                              {row.band8_upgrade}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="rounded-lg border border-accent-primary/30 bg-accent-soft p-3.5 text-[13.5px] text-accent-primary">
                  <span className="font-medium">Tip Fokus Berikutnya: </span>
                  {l3Result.actionable_tip_id}
                </div>
              </div>
            )}
          </section>

          {/* BLOK 6: Model Answer Band 8.5 (Locked/Blurred until submit or explicit unlock) */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[12px] font-medium text-accent-primary">
                  Blok 6 · Model Answer (Band {content.model_answer.band_score})
                </p>
                <h2 className="mt-1">Paragraf Acuan Level Band 8.5+</h2>
              </div>

              {!modelUnlocked && (
                <button
                  type="button"
                  onClick={() => setModelUnlocked(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
                  <span>Buka Model Answer</span>
                </button>
              )}
            </div>

            {!modelUnlocked ? (
              <div className="relative mt-4 overflow-hidden rounded-lg border border-border-subtle bg-canvas p-5">
                <p
                  aria-hidden="true"
                  className="reading-prose select-none blur-[5px] opacity-60"
                >
                  {content.model_answer.paragraph}
                </p>
                <div className="mt-4 flex items-center gap-2 text-[13px] text-ink-secondary">
                  <Lock className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
                  <span>
                    Terkunci sementara agar kamu mencoba menulis sendiri dulu di
                    Level 3 — otomatis terbuka setelah klik{" "}
                    <strong>Nilai Jawaban Saya</strong> atau{" "}
                    <strong>Buka Model Answer</strong>.
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <blockquote className="rounded-r-lg border-l-2 border-accent-primary bg-canvas px-4 py-4 font-serif text-[16px] leading-[1.75] text-ink-primary">
                  {content.model_answer.paragraph}
                </blockquote>

                {content.model_answer.highlighted_features.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-medium text-ink-secondary">
                      Anotasi Fitur Band {content.model_answer.band_score}
                    </p>
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {content.model_answer.highlighted_features.map(
                        (feat, idx) => (
                          <div
                            key={`${feat.phrase}-${idx}`}
                            className="rounded-lg border border-border-subtle bg-canvas p-3.5 text-[13.5px]"
                          >
                            <p className="font-mono text-[12.5px] font-medium text-accent-primary">
                              &ldquo;{feat.phrase}&rdquo;
                            </p>
                            <p className="mt-1 text-[13px] text-ink-secondary">
                              {feat.reason_id}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Stepper Footer Navigation */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={activeTab === 0}
          onClick={() =>
            setActiveTab((prev) => Math.max(0, prev - 1) as 0 | 1 | 2 | 3)
          }
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-4 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Sebelumnya</span>
        </button>

        <span className="font-mono text-[12px] tabular-nums text-ink-secondary">
          Tahap {activeTab + 1} / 4
        </span>

        <button
          type="button"
          disabled={activeTab === 3}
          onClick={() =>
            setActiveTab((prev) => Math.min(3, prev + 1) as 0 | 1 | 2 | 3)
          }
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <span>Lanjut</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </section>
  );
}

