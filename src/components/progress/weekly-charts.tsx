"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailyStudyPoint {
  dateLabel: string; // e.g., "Sen"
  fullDate: string; // YYYY-MM-DD
  minutes: number;
}

export interface QuizScorePoint {
  label: string; // e.g., "14 Des"
  scorePct: number;
  rawLabel: string; // e.g., "4/5"
}

interface WeeklyChartsProps {
  studyData: DailyStudyPoint[];
  quizData: QuizScorePoint[];
}

interface TooltipPayloadEntry {
  value?: number;
  payload?: {
    fullDate?: string;
    rawLabel?: string;
  };
}

function StudyMinutesTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12.5px]">
      <p className="font-medium text-ink-primary">
        {label} {entry.payload?.fullDate ? `· ${entry.payload.fullDate}` : ""}
      </p>
      <p className="tabular-timer mt-0.5 text-accent-primary">
        {entry.value ?? 0} menit belajar
      </p>
    </div>
  );
}

function QuizScoreTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12.5px]">
      <p className="font-medium text-ink-primary">{label}</p>
      <p className="tabular-timer mt-0.5 text-accent-primary">
        {entry.value ?? 0}%{" "}
        {entry.payload?.rawLabel ? `(${entry.payload.rawLabel})` : ""}
      </p>
    </div>
  );
}

export function WeeklyCharts({ studyData, quizData }: WeeklyChartsProps) {
  const totalWeekMinutes = studyData.reduce((acc, d) => acc + d.minutes, 0);
  const avgQuizPct =
    quizData.length > 0
      ? Math.round(
          quizData.reduce((acc, q) => acc + q.scorePct, 0) / quizData.length
        )
      : null;

  return (
    <section
      aria-label="Grafik menit belajar dan skor kuis mingguan"
      className="mt-6 grid gap-4 md:grid-cols-2"
    >
      {/* Chart 1: Daily Study Minutes (7 Days) */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2>Menit Belajar (7 Hari)</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-secondary">
              Garis target harian 15 menit
            </p>
          </div>
          <span className="tabular-timer text-[14px] font-medium text-accent-primary">
            {totalWeekMinutes} mnt
          </span>
        </div>

        <div className="mt-4 h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={studyData}
              margin={{ top: 10, right: 6, left: -22, bottom: 0 }}
            >
              <CartesianGrid
                stroke="var(--border-subtle)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="dateLabel"
                tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                axisLine={{ stroke: "var(--border-subtle)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "var(--bg-subtle)" }}
                content={<StudyMinutesTooltip />}
              />
              <ReferenceLine
                y={15}
                stroke="var(--status-warning)"
                strokeDasharray="4 4"
                strokeWidth={1.25}
              />
              <Bar
                dataKey="minutes"
                fill="var(--accent-primary)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Weekly Quiz Accuracy (%) */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2>Skor Kuis Mingguan</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-secondary">
              Akurasi kuis otomatis pasca sesi
            </p>
          </div>
          <span className="tabular-timer text-[14px] font-medium text-accent-primary">
            {avgQuizPct !== null ? `${avgQuizPct}%` : "—"}
          </span>
        </div>

        {quizData.length === 0 ? (
          <div className="mt-4 flex h-[200px] items-center justify-center rounded-lg border border-border-subtle bg-canvas px-4 text-center text-[13px] text-ink-secondary">
            Selesaikan kuis 5 soal di halaman Belajar untuk melihat grafik
            perkembangan akurasi mingguanmu.
          </div>
        ) : (
          <div className="mt-4 h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={quizData}
                margin={{ top: 10, right: 6, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border-subtle)" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<QuizScoreTooltip />} />
                <Area
                  type="monotone"
                  dataKey="scorePct"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="var(--accent-soft)"
                  fillOpacity={0.75}
                  dot={{
                    r: 3.5,
                    fill: "var(--bg-surface)",
                    stroke: "var(--accent-primary)",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 5,
                    fill: "var(--accent-primary)",
                    stroke: "var(--bg-surface)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

