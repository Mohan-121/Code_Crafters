"use client";

interface ReadinessGaugeProps {
  score: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  hoursSaved?: number;
  dollarsSaved?: number;
}

export function ReadinessGauge({
  score,
  highRiskCount,
  mediumRiskCount,
  lowRiskCount,
  hoursSaved = 0,
  dollarsSaved = 0,
}: ReadinessGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 75
      ? "stroke-emerald-500"
      : clamped >= 40
      ? "stroke-amber-500"
      : "stroke-rose-500";

  const labelText =
    clamped >= 75
      ? "Ready to Build"
      : clamped >= 40
      ? "Needs Clarification"
      : "High Discovery Risk";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={`${strokeColor} transition-all duration-500`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900 dark:text-white">
            {clamped}%
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Brief Readiness
          </p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            {labelText}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {hoursSaved > 0 && (
          <span
            title="Estimated rework hours & budget protected by catching gaps before coding"
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300"
          >
            ~{hoursSaved}h (${dollarsSaved.toLocaleString()}) Protected
          </span>
        )}
        <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {highRiskCount} High Risk
        </span>
        <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          {mediumRiskCount} Medium
        </span>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {lowRiskCount} Low
        </span>
      </div>
    </div>
  );
}
