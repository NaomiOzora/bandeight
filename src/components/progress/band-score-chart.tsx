"use client";

import { Award } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BossFightResult } from "@/types/database";

interface BandScoreChartProps {
  results: BossFightResult[];
}

interface BandPoint {
  label: string;
  overall: number;
  reading: number | null;
  writing: number | null;
  listening: number | null;
  speaking: number | null;
}

function BandTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: BandPoint }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12.5px]">
      <p className="font-medium text-ink-primary">{label}</p>
      <p className="tabular-timer mt-0.5 font-medium text-accent-primary">
        Overall: Band {p.overall.toFixed(1)}
      </p>
      <div className="mt-1 space-y-0.5 font-mono text-[11.5px] tabular-nums text-ink-secondary">
        {p.reading !== null && <p>Reading: {p.reading.toFixed(1)}</p>}
        {p.writing !== null && <p>Writing: {p.writing.toFixed(1)}</p>}
        {p.listening !== null && <p>Listening: {p.listening.toFixed(1)}</p>}
        {p.speaking !== null && <p>Speaking: {p.speaking.toFixed(1)}</p>}
      </div>
    </div>
  );
}

export function BandScoreChart({ results }: BandScoreChartProps) {
  const ordered = [...results].sort(
    (a, b) =>
      a.quarter_number - b.quarter_number ||
      Date.parse(a.created_at) - Date.parse(b.created_at)
  );

  const data: BandPoint[] = ordered.map((r) => ({
    label: `Q${r.quarter_number}`,
    overall: Number(r.overall_estimated_band),
    reading: r.estimated_reading !== null ? Number(r.estimated_reading) : null,
    writing: r.estimated_writing !== null ? Number(r.estimated_writing) : null,
    listening:
      r.estimated_listening !== null ? Number(r.estimated_listening) : null,
    speaking:
      r.estimated_speaking !== null ? Number(r.estimated_speaking) : null,
  }));

  const latest = ordered[ordered.length - 1] ?? null;

  return (
    <section
      aria-label="Perkembangan Band Score Quarterly Boss Fight"
      className="mt-6 rounded-xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[12.5px] text-accent-primary">
            <Award className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="font-medium">Quarterly Boss Fight Trajectory</span>
          </div>
          <h2 className="mt-1">Perkembangan Estimasi Band Score</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-secondary">
            Garis target Band 8.0 sepanjang 8 Kuartal (24 bulan)
          </p>
        </div>

        <span className="tabular-timer text-[16px] font-medium text-accent-primary">
          {latest
            ? `Band ${Number(latest.overall_estimated_band).toFixed(1)}`
            : "Target 8.0"}
        </span>
      </div>

      {data.length === 0 ? (
        <div className="mt-4 rounded-lg border border-border-subtle bg-canvas p-4 text-[13px] text-ink-secondary">
          Belum ada hasil <strong>Quarterly Boss Fight</strong>. Ujian evaluasi
          3 bulanan otomatis terbuka setiap kelipatan 12 minggu di halaman
          Belajar, dan grafik perkembangan Band Score akan tampil di sini.
        </div>
      ) : (
        <div className="mt-4 h-[210px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 12, left: -22, bottom: 0 }}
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
                domain={[4, 9]}
                ticks={[4, 5, 6, 7, 8, 9]}
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<BandTooltip />} />
              <ReferenceLine
                y={8}
                stroke="var(--status-warning)"
                strokeDasharray="4 4"
                strokeWidth={1.25}
              />
              <Line
                type="monotone"
                dataKey="overall"
                stroke="var(--accent-primary)"
                strokeWidth={2.25}
                dot={{
                  r: 4,
                  fill: "var(--bg-surface)",
                  stroke: "var(--accent-primary)",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5.5,
                  fill: "var(--accent-primary)",
                  stroke: "var(--bg-surface)",
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

