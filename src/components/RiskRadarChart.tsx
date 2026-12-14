"use client";

import { RiskRadarAxis } from "@/lib/risk-radar";

interface RiskRadarChartProps {
  axes: RiskRadarAxis[];
}

export function RiskRadarChart({ axes }: RiskRadarChartProps) {
  const cx = 110;
  const cy = 105;
  const maxR = 72;
  const count = axes.length;

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = axes.map((a, i) => getPoint(i, Math.max(0.08, a.score / 100)));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          5-Axis Discovery Risk Radar
        </h3>
        <span className="text-[11px] text-slate-400">
          Higher = healthier
        </span>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <svg
          viewBox="0 0 220 210"
          className="h-44 w-48 shrink-0"
          role="img"
          aria-label="5-axis discovery risk radar chart"
        >
          {rings.map((r) => {
            const pts = axes
              .map((_, i) => {
                const p = getPoint(i, r);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(" ");
            return (
              <polygon
                key={r}
                points={pts}
                fill="none"
                strokeWidth="1"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
            );
          })}

          {axes.map((_, i) => {
            const outer = getPoint(i, 1);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                strokeWidth="1"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
            );
          })}

          <polygon
            points={polygonPoints}
            fill="var(--brand-soft)"
            stroke="var(--brand-accent)"
            strokeWidth="2"
          />

          {dataPoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="var(--brand-accent)"
            />
          ))}
        </svg>

        <div className="w-full space-y-2">
          {axes.map((axis) => {
            const barColor =
              axis.score >= 70
                ? "bg-emerald-500"
                : axis.score >= 40
                ? "bg-amber-500"
                : "bg-rose-500";
            return (
              <div key={axis.label}>
                <div className="mb-0.5 flex justify-between text-[11px] font-medium">
                  <span className="text-slate-700 dark:text-slate-300">
                    {axis.label}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {axis.score}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${axis.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
