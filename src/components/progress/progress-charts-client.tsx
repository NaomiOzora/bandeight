"use client";

import dynamic from "next/dynamic";
import type {
  DailyStudyPoint,
  QuizScorePoint,
} from "@/components/progress/weekly-charts";
import type { BossFightResult } from "@/types/database";

function ChartsSkeleton() {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <div className="h-[290px] rounded-xl border border-border-subtle bg-surface p-5">
        <div className="h-4 w-40 rounded bg-subtle animate-pulse" />
        <div className="mt-4 h-[200px] rounded-lg bg-subtle/60 animate-pulse" />
      </div>
      <div className="h-[290px] rounded-xl border border-border-subtle bg-surface p-5">
        <div className="h-4 w-40 rounded bg-subtle animate-pulse" />
        <div className="mt-4 h-[200px] rounded-lg bg-subtle/60 animate-pulse" />
      </div>
    </div>
  );
}

function BandChartSkeleton() {
  return (
    <div className="mt-6 h-[300px] rounded-xl border border-border-subtle bg-surface p-5">
      <div className="h-4 w-52 rounded bg-subtle animate-pulse" />
      <div className="mt-4 h-[210px] rounded-lg bg-subtle/60 animate-pulse" />
    </div>
  );
}

const DynamicWeeklyCharts = dynamic(
  () =>
    import("@/components/progress/weekly-charts").then((m) => m.WeeklyCharts),
  { ssr: false, loading: ChartsSkeleton }
);

const DynamicBandScoreChart = dynamic(
  () =>
    import("@/components/progress/band-score-chart").then(
      (m) => m.BandScoreChart
    ),
  { ssr: false, loading: BandChartSkeleton }
);

export function ProgressChartsClient({
  studyData,
  quizData,
  bossFightResults,
}: {
  studyData: DailyStudyPoint[];
  quizData: QuizScorePoint[];
  bossFightResults: BossFightResult[];
}) {
  return (
    <>
      <DynamicWeeklyCharts studyData={studyData} quizData={quizData} />
      <DynamicBandScoreChart results={bossFightResults} />
    </>
  );
}

