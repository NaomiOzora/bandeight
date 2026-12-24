"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { EditorialMarkdown } from "@/components/learn/editorial-markdown";
import type { WeeklyReport } from "@/types/database";

interface WeeklyReportsArchiveProps {
  reports: WeeklyReport[];
}

export function WeeklyReportsArchive({ reports }: WeeklyReportsArchiveProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    reports[0]?.id ?? null
  );

  return (
    <section
      aria-label="Arsip Rapor Mingguan"
      className="mt-6 rounded-xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2>Arsip Rapor Mingguan</h2>
          <p className="mt-0.5 text-[13px] text-ink-secondary">
            Sintesis otomatis setiap Minggu pukul 21.30 WIB oleh Gemini 2.5 Pro.
          </p>
        </div>
        <span className="font-mono text-[12px] tabular-nums text-ink-secondary">
          {reports.length} rapor
        </span>
      </div>

      {reports.length === 0 ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-border-subtle bg-canvas p-4 text-[13.5px] text-ink-secondary">
          <FileText className="h-4 w-4 shrink-0 text-accent-primary" strokeWidth={1.75} />
          <span>
            Rapor mingguan pertamamu akan muncul otomatis di sini dan dikirim ke
            email setiap hari Minggu pukul 21.30 WIB.
          </span>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {reports.map((report) => {
            const isOpen = expandedId === report.id;
            return (
              <div
                key={report.id}
                className="overflow-hidden rounded-lg border border-border-subtle bg-canvas"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : report.id)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] font-medium tabular-nums text-ink-primary">
                      {report.week_start} – {report.week_end}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-ink-secondary">
                      <span className="tabular-timer">{report.total_minutes} mnt</span>
                      {" · "}
                      <span className="tabular-timer">
                        {report.sessions_completed} sesi
                      </span>
                      {report.average_quiz_score !== null && (
                        <>
                          {" · Kuis "}
                          <span className="tabular-timer text-accent-primary">
                            {Number(report.average_quiz_score).toFixed(0)}%
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  {isOpen ? (
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                  ) : (
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-border-subtle bg-surface px-4 py-4">
                    <EditorialMarkdown
                      content={report.ai_summary_markdown}
                      compact
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

