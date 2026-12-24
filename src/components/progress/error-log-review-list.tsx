"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type { ErrorLog } from "@/types/database";

interface ErrorLogReviewListProps {
  initialErrors: ErrorLog[];
}

const STAGE_LABELS: Record<number, string> = {
  1: "Tahap 1 (+3h)",
  2: "Tahap 2 (+7h)",
  3: "Tahap 3 (+30h)",
  4: "Mastered",
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function ErrorLogReviewList({
  initialErrors,
}: ErrorLogReviewListProps) {
  const [errors, setErrors] = useState<ErrorLog[]>(initialErrors);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showUpcoming, setShowUpcoming] = useState(false);

  const nowMs = Date.now();
  const activeErrors = errors.filter((e) => e.review_stage < 4);
  const dueToday = activeErrors.filter(
    (e) => Date.parse(e.next_review_at) <= nowMs
  );
  const upcoming = activeErrors.filter(
    (e) => Date.parse(e.next_review_at) > nowMs
  );

  async function handleReviewAction(item: ErrorLog, action: "advance" | "reset") {
    setUpdatingId(item.id);
    try {
      const res = await fetch(`/api/error-logs/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          currentStage: item.review_stage,
        }),
      });

      if (res.ok) {
        const updated = (await res.json()) as {
          review_stage: 1 | 2 | 3 | 4;
          next_review_at: string;
        };
        setErrors((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? {
                  ...row,
                  review_stage: updated.review_stage,
                  next_review_at: updated.next_review_at,
                }
              : row
          )
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section
      aria-label="Personal Error Log siap review hari ini"
      className="mt-6 rounded-xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2>Personal Error Log (Spaced Repetition)</h2>
          <p className="mt-0.5 text-[13px] text-ink-secondary">
            Pola kesalahan grammar & kosakata yang jatuh tempo untuk diulas hari
            ini.
          </p>
        </div>

        <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-[12px] font-medium tabular-nums text-accent-primary">
          {dueToday.length} siap review
        </span>
      </div>

      {dueToday.length === 0 ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-border-subtle bg-canvas p-4 text-[13.5px] text-ink-secondary">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-accent-primary"
            strokeWidth={1.75}
          />
          <span>
            Tidak ada Error Log yang jatuh tempo hari ini. Setiap kesalahan pada
            kuis atau Speaking akan otomatis terjadwal (+3 hari, +7 hari, +30
            hari).
          </span>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {dueToday.map((item) => {
            const busy = updatingId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-lg border border-border-subtle bg-canvas p-4 text-[14px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-secondary">
                  <span className="font-mono font-medium text-ink-primary">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 font-mono tabular-nums">
                    <AlertCircle
                      className="h-3 w-3 text-status-warning"
                      strokeWidth={1.75}
                    />
                    {STAGE_LABELS[item.review_stage] ?? `Tahap ${item.review_stage}`}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5 rounded-md border border-border-subtle bg-surface p-3 text-[13.5px]">
                  <p>
                    <span className="font-medium text-status-error">
                      Asli:{" "}
                    </span>
                    <span className="text-ink-primary">
                      {item.original_sentence}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium text-accent-primary">
                      Benar:{" "}
                    </span>
                    <span className="font-medium text-ink-primary">
                      {item.corrected_sentence}
                    </span>
                  </p>
                </div>

                <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
                  {item.explanation_id}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleReviewAction(item, "advance")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent-primary px-3.5 text-[13px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    )}
                    <span>
                      {item.review_stage >= 3
                        ? "Tandai Mastered"
                        : "Sudah Paham (Lanjut Tahap)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleReviewAction(item, "reset")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 text-[13px] text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Ulangi (+3 hari)</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Upcoming Scheduled Reviews Toggle */}
      {upcoming.length > 0 && (
        <div className="mt-4 border-t border-border-subtle pt-3">
          <button
            type="button"
            onClick={() => setShowUpcoming((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-ink-secondary transition-colors duration-150 ease-out hover:text-ink-primary cursor-pointer"
          >
            <Clock className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {showUpcoming
                ? `Sembunyikan jadwal mendatang (${upcoming.length})`
                : `Lihat ${upcoming.length} Error Log terjadwal berikutnya`}
            </span>
          </button>

          {showUpcoming && (
            <div className="mt-2 space-y-2">
              {upcoming.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-[13px]"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[12px] text-ink-secondary">
                      {item.category}
                    </span>
                    <p className="truncate text-ink-primary">
                      {item.corrected_sentence}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink-secondary">
                    Review {formatShortDate(item.next_review_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

