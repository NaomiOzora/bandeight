"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";
import { formatStudyTime } from "@/components/layout/sticky-study-header";
import { cn } from "@/lib/utils";
import type {
  SpeakingCueCard,
  SpeakingEvaluationResult,
} from "@/types/studio";

const MAX_RECORDING_SECONDS = 120; // 2 minutes (IELTS Speaking Part 2)

interface SpeakingPracticeTabProps {
  defaultCueCard: SpeakingCueCard;
  allCueCards: SpeakingCueCard[];
}

function selectSupportedRecorderMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4;codecs=mp4a.40.2",
    "audio/mp4",
    "audio/aac",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

function extensionForMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes("mp4") || lower.includes("m4a")) return "m4a";
  if (lower.includes("aac")) return "aac";
  if (lower.includes("ogg")) return "ogg";
  return "webm";
}

export function SpeakingPracticeTab({
  defaultCueCard,
  allCueCards,
}: SpeakingPracticeTabProps) {
  const [selectedCardId, setSelectedCardId] = useState(defaultCueCard.id);
  const [prepNotes, setPrepNotes] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [recordedDuration, setRecordedDuration] = useState(0);

  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakingEvaluationResult | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimestampRef = useRef<number>(0);

  const activeCard =
    allCueCards.find((c) => c.id === selectedCardId) ?? defaultCueCard;

  const stopMediaTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Revoke in-memory object URL on change/unmount (zero storage footprint)
  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  // Stop recording cleanly on unmount
  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      stopMediaTracks();
    };
  }, [stopMediaTracks]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  // 2-minute timestamp-based timer with automatic stop at 120s
  useEffect(() => {
    if (!isRecording) return;

    const tick = () => {
      const secs = Math.max(
        0,
        Math.floor((Date.now() - startTimestampRef.current) / 1000)
      );
      setElapsedSeconds(Math.min(MAX_RECORDING_SECONDS, secs));
      if (secs >= MAX_RECORDING_SECONDS) {
        stopRecording();
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRecording, stopRecording]);

  async function startRecording() {
    setErrorMsg(null);
    setEvaluation(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setErrorMsg(
        "Browser ini belum mendukung perekaman suara MediaRecorder. Gunakan Safari iOS 14.3+ atau Chrome terbaru."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;

      const mimeType = selectSupportedRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const finalSecs = Math.min(
          MAX_RECORDING_SECONDS,
          Math.max(1, Math.round((Date.now() - startTimestampRef.current) / 1000))
        );

        stopMediaTracks();
        setRecordedDuration(finalSecs);
        setElapsedSeconds(finalSecs);
        setAudioBlob(blob);

        setAudioPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      };

      recorderRef.current = recorder;
      startTimestampRef.current = Date.now();
      setElapsedSeconds(0);
      setAudioBlob(null);
      setIsRecording(true);
      // 1000ms timeslice ensures reliable chunk flushing on iOS Safari
      recorder.start(1000);
    } catch {
      stopMediaTracks();
      setErrorMsg(
        "Izin mikrofon ditolak atau perangkat audio tidak tersedia. Aktifkan izin mikrofon di browser lalu coba lagi."
      );
    }
  }

  function resetRecording() {
    if (isRecording) stopRecording();
    setAudioBlob(null);
    setRecordedDuration(0);
    setElapsedSeconds(0);
    setEvaluation(null);
    setErrorMsg(null);
    setAudioPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }

  async function handleEvaluate() {
    if (!audioBlob || evaluating) return;

    setEvaluating(true);
    setErrorMsg(null);

    try {
      const ext = extensionForMime(audioBlob.type);
      const formData = new FormData();
      formData.append("audio", audioBlob, `speaking-part2.${ext}`);
      formData.append("promptTitle", activeCard.title);
      formData.append(
        "promptCueCard",
        `${activeCard.prompt} You should say: ${activeCard.bulletPoints.join("; ")}`
      );
      formData.append("durationSeconds", String(recordedDuration));

      const res = await fetch("/api/speaking/evaluate", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as SpeakingEvaluationResult & {
        error?: string;
      };

      if (!res.ok || !data.transcript) {
        setErrorMsg(data.error || "Gagal mengevaluasi rekaman Speaking.");
        return;
      }

      setEvaluation(data);
    } catch {
      setErrorMsg("Koneksi gagal saat mengirim rekaman untuk evaluasi.");
    } finally {
      setEvaluating(false);
    }
  }

  const progressPct = Math.min(100, (elapsedSeconds / MAX_RECORDING_SECONDS) * 100);
  const nearLimit = isRecording && elapsedSeconds >= 100;

  return (
    <div className="space-y-5">
      {/* Cue Card Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="speaking-topic-select"
          className="text-[13px] font-medium text-ink-secondary"
        >
          Prompt Speaking Part 2
        </label>
        <select
          id="speaking-topic-select"
          value={selectedCardId}
          disabled={isRecording}
          onChange={(e) => {
            setSelectedCardId(e.target.value);
            resetRecording();
          }}
          className="min-h-[44px] rounded-lg border border-border-subtle bg-surface px-3 text-[13.5px] text-ink-primary focus:border-accent-primary focus:outline-none disabled:opacity-60"
        >
          {allCueCards.map((card) => (
            <option key={card.id} value={card.id}>
              {card.weekLabel}
            </option>
          ))}
        </select>
      </div>

      {/* IELTS Speaking Part 2 Cue Card */}
      <section className="rounded-xl border border-border-subtle bg-surface p-5 md:p-6">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-accent-primary">
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{activeCard.weekLabel} · Cue Card</span>
        </div>

        <h2 className="mt-2">{activeCard.title}</h2>
        <p className="reading-prose mt-2">{activeCard.prompt}</p>

        <p className="mt-3 text-[13px] font-medium text-ink-secondary">
          You should say:
        </p>
        <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[14.5px] text-ink-primary marker:text-ink-secondary">
          {activeCard.bulletPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <p className="mt-4 rounded-lg border border-border-subtle bg-subtle px-3.5 py-2.5 text-[13px] text-ink-secondary">
          {activeCard.targetFocusId}
        </p>

        {/* Optional Quick Prep Notes */}
        <div className="mt-4">
          <label
            htmlFor="speaking-prep-notes"
            className="mb-1.5 block text-[12.5px] text-ink-secondary"
          >
            Catatan Kata Kunci (Opsional — 1 menit persiapan sebelum merekam)
          </label>
          <textarea
            id="speaking-prep-notes"
            rows={2}
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            placeholder="Catat 5–6 kata kunci atau collocation yang ingin dipakai..."
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2 text-[14px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Recorder Console (Zero-Storage) */}
      <section className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
                <Clock className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
                <span>
                  {isRecording
                    ? nearLimit
                      ? "Hampir 2 menit — siapkan kalimat penutup"
                      : "Merekam jawaban Speaking Part 2..."
                    : audioBlob
                      ? "Rekaman siap dievaluasi (tidak disimpan ke server)"
                      : "Batas simulasi 2 menit (Zero-Storage)"}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={cn(
                    "tabular-timer text-[24px] font-medium",
                    nearLimit
                      ? "text-status-warning"
                      : isRecording
                        ? "text-accent-primary"
                        : "text-ink-primary"
                  )}
                >
                  {formatStudyTime(elapsedSeconds)}
                </span>
                <span className="tabular-timer text-[13px] text-ink-secondary">
                  / 02:00
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={() => void startRecording()}
                  disabled={evaluating}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  <Mic className="h-4 w-4" strokeWidth={1.75} />
                  <span>{audioBlob ? "Rekam Ulang" : "Mulai Rekam"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-status-error bg-status-error px-5 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:opacity-90 cursor-pointer"
                >
                  <Square className="h-4 w-4" strokeWidth={1.75} />
                  <span>Hentikan Rekaman</span>
                </button>
              )}

              {audioBlob && !isRecording && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleEvaluate()}
                    disabled={evaluating}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-4 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                  >
                    {evaluating ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <Send className="h-4 w-4" strokeWidth={1.75} />
                    )}
                    <span>
                      {evaluating
                        ? "Mengevaluasi Audio..."
                        : "Evaluasi Speaking (AI)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={resetRecording}
                    disabled={evaluating}
                    aria-label="Hapus rekaman sementara"
                    className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg border border-border-subtle bg-canvas text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Local In-Memory Preview */}
          {audioPreviewUrl && !isRecording && (
            <div className="mt-4 rounded-lg border border-border-subtle bg-canvas p-3">
              <p className="mb-2 text-[12.5px] text-ink-secondary">
                Pratinjau lokal di perangkatmu (otomatis terhapus saat halaman ditutup)
              </p>
              <audio src={audioPreviewUrl} controls className="w-full" />
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* 2px Progress Bar */}
        <div className="h-[2px] w-full bg-subtle">
          <div
            className={cn(
              "h-full transition-all duration-150 ease-out",
              nearLimit ? "bg-status-warning" : "bg-accent-primary"
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Strict IELTS Examiner Evaluation Report */}
      {evaluation && (
        <section
          aria-label="Hasil Evaluasi Speaking IELTS"
          className="space-y-5 rounded-xl border border-border-subtle bg-surface p-5 md:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <p className="text-[13px] text-ink-secondary">
                Estimasi Speaking Band (Rubrik Ketat)
              </p>
              <p className="tabular-timer mt-0.5 text-[26px] font-medium text-accent-primary">
                Band {evaluation.overall_band.toFixed(1)}
              </p>
            </div>

            {typeof evaluation.saved_error_logs === "number" &&
              evaluation.saved_error_logs > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent-primary">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {evaluation.saved_error_logs} koreksi disimpan ke Error Log
                    (+3 hari)
                  </span>
                </span>
              )}
          </div>

          {/* 4 Official IELTS Criteria */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              {
                label: "Fluency & Coherence",
                val: evaluation.criteria.fluency_coherence,
              },
              {
                label: "Lexical Resource",
                val: evaluation.criteria.lexical_resource,
              },
              {
                label: "Grammar Accuracy",
                val: evaluation.criteria.grammatical_range_accuracy,
              },
              {
                label: "Pronunciation",
                val: evaluation.criteria.pronunciation,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-border-subtle bg-canvas p-3"
              >
                <p className="text-[12px] text-ink-secondary">{item.label}</p>
                <p className="tabular-timer mt-1 text-[18px] font-medium text-ink-primary">
                  {item.val.toFixed(1)}
                </p>
              </div>
            ))}
          </div>

          {/* Bahasa Indonesia Coaching Summary */}
          <div className="rounded-lg border border-border-subtle bg-subtle p-4 text-[14px] text-ink-primary">
            <p className="font-medium">Ringkasan Penguji</p>
            <p className="mt-1 leading-relaxed text-ink-secondary">
              {evaluation.summary_id}
            </p>
          </div>

          {/* Verbatim Transcript */}
          <div>
            <h3 className="font-serif text-[16.5px] font-medium text-ink-primary">
              Transkrip Rekaman
            </h3>
            <blockquote className="mt-2 rounded-r-lg border-l-2 border-accent-primary bg-canvas px-4 py-3 text-[14.5px] leading-relaxed text-ink-primary">
              {evaluation.transcript}
            </blockquote>
          </div>

          {/* Grammar Corrections (Asli vs Band 7.0 vs Band 8.0+) */}
          {evaluation.grammar_corrections.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif text-[16.5px] font-medium text-ink-primary">
                Bedah Grammar & Upgrade Band 8.0+
              </h3>
              {evaluation.grammar_corrections.map((corr, idx) => (
                <div
                  key={`${corr.category}-${idx}`}
                  className="rounded-lg border border-border-subtle bg-canvas p-4 text-[13.5px]"
                >
                  <span className="font-mono text-[11.5px] text-ink-secondary">
                    {corr.category}
                  </span>
                  <div className="mt-2 space-y-1.5">
                    <p>
                      <span className="font-medium text-status-error">
                        Aslimu:{" "}
                      </span>
                      <span className="text-ink-primary">
                        {corr.original_sentence}
                      </span>
                    </p>
                    <p>
                      <span className="font-medium text-ink-secondary">
                        Band 7.0 (Natural):{" "}
                      </span>
                      <span className="text-ink-primary">
                        {corr.band7_natural}
                      </span>
                    </p>
                    <p>
                      <span className="font-medium text-accent-primary">
                        Band 8.0+ (C1):{" "}
                      </span>
                      <span className="font-medium text-ink-primary">
                        {corr.band8_upgrade}
                      </span>
                    </p>
                  </div>
                  <p className="mt-2 border-t border-border-subtle pt-2 text-[13px] text-ink-secondary">
                    {corr.explanation_id}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Collocation Suggestions */}
          {evaluation.collocation_suggestions.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-serif text-[16.5px] font-medium text-ink-primary">
                Saran Collocation C1
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {evaluation.collocation_suggestions.map((col, idx) => (
                  <div
                    key={`${col.collocation}-${idx}`}
                    className="rounded-lg border border-border-subtle bg-canvas p-3.5 text-[13.5px]"
                  >
                    <p className="font-medium text-accent-primary">
                      {col.collocation}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-ink-secondary">
                      {col.meaning_id}
                    </p>
                    <p className="mt-1.5 italic text-ink-primary">
                      &ldquo;{col.example_sentence}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Next Tip */}
          <div className="rounded-lg border border-accent-primary/30 bg-accent-soft p-4 text-[13.5px] text-accent-primary">
            <p className="font-medium">Fokus Latihan Berikutnya</p>
            <p className="mt-1">{evaluation.actionable_tip_id}</p>
          </div>
        </section>
      )}
    </div>
  );
}

