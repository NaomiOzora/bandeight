"use client";

import type { ReactNode } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface StickyStudyHeaderProps {
  /** Elapsed study seconds for the current session */
  elapsedSeconds: number;
  /** Target session duration in seconds (default: 900 = 15 minutes) */
  targetSeconds?: number;
  /** Short context label displayed on the left */
  sessionLabel?: string;
  /** Whether a study session is actively counting */
  isActive?: boolean;
  /** Optional compact right-side action slot (e.g. AI Tutor button) */
  actionSlot?: ReactNode;
  className?: string;
}

export function formatStudyTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StickyStudyHeader({
  elapsedSeconds,
  targetSeconds = 900,
  sessionLabel = "Sesi Harian 15 Menit",
  isActive = false,
  actionSlot,
  className,
}: StickyStudyHeaderProps) {
  const progressPct = Math.min(
    100,
    Math.max(0, (elapsedSeconds / Math.max(1, targetSeconds)) * 100)
  );
  const isCompleted = elapsedSeconds >= targetSeconds;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "sticky top-0 z-30 border-b border-border-subtle bg-surface transition-colors duration-150 ease-out",
        className
      )}
    >
      <div className="mx-auto flex min-h-[52px] max-w-[1280px] items-center justify-between gap-2 px-4 py-1 md:px-8">
        <div className="flex min-w-0 items-center gap-2 text-[13px] text-ink-secondary">
          <Clock
            className={cn(
              "h-4 w-4 shrink-0",
              isActive || isCompleted
                ? "text-accent-primary"
                : "text-ink-secondary"
            )}
            strokeWidth={1.75}
          />
          <span className="truncate font-medium text-ink-primary">
            {sessionLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-[13px]">
            <span
              className={cn(
                "tabular-timer font-medium",
                isCompleted
                  ? "text-accent-primary"
                  : isActive
                    ? "text-ink-primary"
                    : "text-ink-secondary"
              )}
            >
              {formatStudyTime(elapsedSeconds)}
            </span>
            <span className="text-ink-secondary">/</span>
            <span className="tabular-timer text-ink-secondary">
              {formatStudyTime(targetSeconds)}
            </span>
          </div>

          {actionSlot}
        </div>
      </div>

      {/* 2px thin progress bar — unobtrusive editorial indicator */}
      <div className="h-[2px] w-full bg-subtle">
        <div
          className="h-full bg-accent-primary transition-all duration-150 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
