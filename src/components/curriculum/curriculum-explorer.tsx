"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Headphones,
  Languages,
  Mic,
  PenLine,
  RefreshCw,
} from "lucide-react";
import { EditorialMarkdown } from "@/components/learn/editorial-markdown";
import { ModuleExportActions } from "@/components/learn/module-export-actions";
import {
  MONTH_THEMES,
  PHASES_METADATA,
  SKILL_LABELS,
} from "@/lib/curriculum-metadata";
import { cn } from "@/lib/utils";
import type { CurriculumModule, SkillFocus } from "@/types/database";

interface CurriculumExplorerProps {
  modules: CurriculumModule[];
  dataSource: "supabase" | "preview";
  completedModuleIds: string[];
  currentDayIndex: number;
}

function SkillIcon({ skill }: { skill: SkillFocus }) {
  const cls = "h-3.5 w-3.5 shrink-0";
  switch (skill) {
    case "grammar":
      return <PenLine className={cls} strokeWidth={1.75} />;
    case "listening":
      return <Headphones className={cls} strokeWidth={1.75} />;
    case "vocabulary":
      return <Languages className={cls} strokeWidth={1.75} />;
    case "speaking":
      return <Mic className={cls} strokeWidth={1.75} />;
    case "reading":
      return <BookOpen className={cls} strokeWidth={1.75} />;
    case "writing":
      return <BookMarked className={cls} strokeWidth={1.75} />;
    case "review":
      return <RefreshCw className={cls} strokeWidth={1.75} />;
  }
}

export function CurriculumExplorer({
  modules,
  dataSource,
  completedModuleIds,
  currentDayIndex,
}: CurriculumExplorerProps) {
  const [activePhase, setActivePhase] = useState<1 | 2 | 3 | 4>(1);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(1);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  const completedIdSet = useMemo(
    () => new Set(completedModuleIds),
    [completedModuleIds]
  );

  const completedDaysCount = Math.max(0, currentDayIndex - 1);
  const remainingMaterialsCount = Math.max(0, 730 - completedDaysCount);

  const currentPhaseInfo = PHASES_METADATA.find(
    (p) => p.phase === activePhase
  )!;

  const modulesByMonth = useMemo(() => {
    const map = new Map<number, CurriculumModule[]>();
    for (const mod of modules) {
      if (mod.phase !== activePhase) continue;
      const list = map.get(mod.month_number) ?? [];
      list.push(mod);
      map.set(mod.month_number, list);
    }
    return map;
  }, [modules, activePhase]);

  function handleSelectPhase(phase: 1 | 2 | 3 | 4) {
    setActivePhase(phase);
    const firstMonth = PHASES_METADATA.find((p) => p.phase === phase)?.months[0];
    setExpandedMonth(firstMonth ?? null);
    setExpandedModuleId(null);
  }

  return (
    <div className="mt-6 space-y-5">
      {/* Phase Tabs (44px+ touch targets) */}
      <div
        role="tablist"
        aria-label="Pilih fase kurikulum"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {PHASES_METADATA.map((item) => {
          const isActive = item.phase === activePhase;
          return (
            <button
              key={item.phase}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectPhase(item.phase)}
              className={cn(
                "flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3.5 py-2 text-left transition-colors duration-150 ease-out cursor-pointer",
                isActive
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-subtle bg-surface text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              )}
            >
              <span className="text-[13px] font-medium leading-tight">
                {item.label}
              </span>
              <span className="mt-0.5 font-mono text-[11px] tabular-nums opacity-85">
                {item.monthsLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Phase Overview Card */}
      <section className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-medium text-accent-primary">
            {currentPhaseInfo.label} · {currentPhaseInfo.monthsLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-ink-secondary">
            <Database className="h-3.5 w-3.5" strokeWidth={1.75} />
            {dataSource === "supabase"
              ? `${completedDaysCount}/730 selesai · Sisa ${remainingMaterialsCount} materi`
              : "Kerangka statis (belum di-seed)"}
          </span>
        </div>

        <h2 className="mt-3">{currentPhaseInfo.title}</h2>
        <p className="mt-1.5 text-[14.5px] text-ink-secondary">
          {currentPhaseInfo.target}
        </p>

        <div className="mt-3 flex items-start gap-2 border-t border-border-subtle pt-3 text-[13px] text-ink-secondary">
          <BookMarked
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            strokeWidth={1.75}
          />
          <span>{currentPhaseInfo.references}</span>
        </div>
      </section>

      {/* Notice when previewing without seeded Supabase */}
      {dataSource === "preview" && (
        <div className="rounded-lg border border-border-subtle bg-subtle px-4 py-3 text-[13px] text-ink-secondary">
          Jalankan <code className="font-mono">supabase/schema.sql</code> dan{" "}
          <code className="font-mono">supabase/seed_curriculum.sql</code> di
          Supabase SQL Editor agar 28 modul harian Bulan 1 dan 100 modul
          kerangka Bulan 2–24 tampil langsung dari database.
        </div>
      )}

      {/* Months Accordion for Active Phase */}
      <div className="space-y-3">
        {currentPhaseInfo.months.map((monthNum) => {
          const monthModules = modulesByMonth.get(monthNum) ?? [];
          const isOpen = expandedMonth === monthNum;
          const themeTitle = MONTH_THEMES[monthNum] ?? `Bulan ${monthNum}`;

          return (
            <div
              key={monthNum}
              className="overflow-hidden rounded-xl border border-border-subtle bg-surface"
            >
              <button
                type="button"
                onClick={() => setExpandedMonth(isOpen ? null : monthNum)}
                aria-expanded={isOpen}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
                    <CalendarDays
                      className="h-3.5 w-3.5 shrink-0 text-accent-primary"
                      strokeWidth={1.75}
                    />
                    <span className="font-mono font-medium text-ink-primary tabular-nums">
                      Bulan {monthNum}
                    </span>
                    {monthModules.length > 0 && (
                      <span className="font-mono text-[12px] tabular-nums">
                        · {monthModules.length} modul
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[14.5px] font-medium text-ink-primary">
                    {themeTitle}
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
                <div className="border-t border-border-subtle bg-canvas/60 px-4 py-3 md:px-5">
                  {monthModules.length === 0 ? (
                    <p className="py-2 text-[13px] text-ink-secondary">
                      Belum ada data modul di database untuk Bulan {monthNum}.
                      Jalankan{" "}
                      <code className="font-mono">
                        supabase/seed_curriculum.sql
                      </code>{" "}
                      untuk memuat silabus lengkap.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {monthModules.map((mod) => {
                        const isDetailOpen = expandedModuleId === mod.id;
                        const isDailyModule = monthNum === 1;
                        const modDayIndex =
                          (mod.week_number - 1) * 7 + mod.day_of_week;
                        const isCompleted =
                          completedIdSet.has(mod.id) ||
                          modDayIndex < currentDayIndex;
                        const isCurrentActive =
                          !isCompleted && modDayIndex === currentDayIndex;

                        return (
                          <div
                            key={mod.id}
                            className="rounded-lg border border-border-subtle bg-surface"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedModuleId(
                                  isDetailOpen ? null : mod.id
                                )
                              }
                              aria-expanded={isDetailOpen}
                              className="flex min-h-[48px] w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-secondary">
                                  <span className="font-mono tabular-nums text-ink-primary">
                                    {isDailyModule
                                      ? `Materi ${modDayIndex} · M${mod.week_number}`
                                      : `Minggu ${mod.week_number} · Materi ${modDayIndex}`}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded bg-accent-soft px-2 py-0.5 text-accent-primary">
                                    <SkillIcon skill={mod.skill_focus} />
                                    <span>{SKILL_LABELS[mod.skill_focus]}</span>
                                  </span>
                                  {isCompleted && (
                                    <span className="inline-flex items-center gap-1 rounded border border-accent-primary/30 bg-accent-soft px-2 py-0.5 font-medium text-accent-primary">
                                      <CheckCircle2
                                        className="h-3 w-3"
                                        strokeWidth={1.75}
                                      />
                                      <span>Selesai</span>
                                    </span>
                                  )}
                                  {isCurrentActive && (
                                    <span className="rounded border border-border-subtle bg-subtle px-2 py-0.5 font-medium text-ink-primary">
                                      Materi Aktif
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-[14.5px] font-medium text-ink-primary">
                                  {mod.title}
                                </p>
                              </div>

                              {isDetailOpen ? (
                                <ChevronDown
                                  className="mt-1 h-4 w-4 shrink-0 text-ink-secondary"
                                  strokeWidth={1.75}
                                />
                              ) : (
                                <ChevronRight
                                  className="mt-1 h-4 w-4 shrink-0 text-ink-secondary"
                                  strokeWidth={1.75}
                                />
                              )}
                            </button>

                            {isDetailOpen && (
                              <div className="border-t border-border-subtle bg-subtle/60 px-4 py-3.5 text-[14px]">
                                {mod.reference_source && (
                                  <p className="mb-3 text-[12.5px] text-ink-secondary">
                                    Referensi: {mod.reference_source}
                                  </p>
                                )}
                                <EditorialMarkdown
                                  content={mod.content_markdown}
                                  compact
                                />
                                <div className="mt-4 space-y-3 border-t border-border-subtle pt-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Link
                                      href={`/belajar?moduleId=${encodeURIComponent(mod.id)}`}
                                      className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-accent-primary underline-offset-4 hover:underline"
                                    >
                                      <span>
                                        {isCompleted
                                          ? "Ulas Ulang di Ruang Belajar"
                                          : "Buka di Ruang Belajar"}
                                      </span>
                                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    </Link>
                                  </div>
                                  <ModuleExportActions
                                    module={mod}
                                    materialIndex={modDayIndex}
                                    useApiDownload={true}
                                    variant="compact"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
