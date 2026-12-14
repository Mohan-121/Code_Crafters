"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Flame,
  HelpCircle,
  Quote,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { RiskRadarChart } from "@/components/RiskRadarChart";
import {
  detectScopeContradictions,
  recommendArchitectureOptions,
} from "@/lib/contradiction-detector";
import {
  computeRiskRadar,
  getMissingDecisionImpacts,
} from "@/lib/risk-radar";
import { BriefAnalysisResult } from "@/lib/types";

interface TriageCiteTabProps {
  analysis: BriefAnalysisResult;
  activeHighlightId: string | null;
  onJumpToQuote: (id: string) => void;
}

export function TriageCiteTab({
  analysis,
  activeHighlightId,
  onJumpToQuote,
}: TriageCiteTabProps) {
  const { confirmed, unclear, vagueTerms, missing, rejectedHallucinations } =
    analysis;
  const { toast } = useApp();
  const [showLedger, setShowLedger] = useState(false);

  const conflicts = detectScopeContradictions(analysis);
  const archSuggestions = recommendArchitectureOptions(analysis);
  const radarAxes = computeRiskRadar(analysis);
  const impactMap = getMissingDecisionImpacts(analysis);

  return (
    <div className="space-y-5">
      {/* Scope Contradiction & Feasibility Alerts */}
      {conflicts.length > 0 && (
        <div className="space-y-2.5">
          {conflicts.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-rose-300 bg-rose-50/90 p-3.5 text-xs dark:border-rose-900 dark:bg-rose-950/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-rose-800 dark:text-rose-200">
                  <Flame className="h-4 w-4 text-rose-600" />
                  {c.title}
                </span>
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  {c.severity} Conflict
                </span>
              </div>
              <p className="mt-1.5 text-rose-900/90 dark:text-rose-200/90">
                {c.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 p-2.5 dark:bg-slate-900/80">
                <p className="flex-1 text-[11px] italic text-slate-700 dark:text-slate-300">
                  &ldquo;{c.pushbackScript}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(c.pushbackScript);
                    toast("Diplomatic pushback script copied", "success");
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                >
                  <Copy className="h-3 w-3" />
                  Copy Script
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5-Axis Risk Radar */}
      <RiskRadarChart axes={radarAxes} />
      {/* Rejected Hallucinations Guardrail Banner (shown only if Pass 2 caught ungrounded items) */}
      {rejectedHallucinations.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
          <p className="font-semibold">
            Anti-Hallucination Verifier blocked {rejectedHallucinations.length}{" "}
            unverified item(s)
          </p>
          <p className="mt-0.5 text-blue-800">
            Pass 2 rejected items without an exact verbatim quote in the client
            message.
          </p>
        </div>
      )}

      {/* 1. Confirmed Facts */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Confirmed Facts ({confirmed.length})
          </h3>
          <span className="text-[11px] text-slate-500">
            Click to highlight in original text
          </span>
        </div>

        {confirmed.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
            No concrete facts were explicitly confirmed in the pasted message.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {confirmed.map((item) => {
              const isActive = activeHighlightId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onJumpToQuote(item.id)}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                    isActive
                      ? "border-blue-500 bg-emerald-50/90 ring-2 ring-blue-500/20"
                      : "border-emerald-200 bg-emerald-50/50 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  <span className="text-xs font-semibold text-emerald-950">
                    {item.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-emerald-800 ring-1 ring-emerald-200">
                    <Quote className="h-3 w-3 shrink-0" aria-hidden="true" />
                    &ldquo;{item.quote}&rdquo;
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Unclear / Subjective Items */}
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
          <HelpCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          Unclear / Needs Definition ({unclear.length})
        </h3>

        {unclear.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
            No ambiguous phrases detected.
          </p>
        ) : (
          <div className="space-y-2">
            {unclear.map((item) => {
              const isActive = activeHighlightId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onJumpToQuote(item.id)}
                  className={`flex w-full flex-col items-start gap-1 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                    isActive
                      ? "border-blue-500 bg-amber-50 ring-2 ring-blue-500/20"
                      : "border-amber-200 bg-amber-50/50 hover:border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-950">
                      {item.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-amber-800 ring-1 ring-amber-200">
                      <Quote className="h-3 w-3 shrink-0" aria-hidden="true" />
                      &ldquo;{item.quote}&rdquo;
                    </span>
                  </div>
                  {item.reason && (
                    <p className="text-xs text-amber-900/90">{item.reason}</p>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Vague-Word Detector */}
      {vagueTerms.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Ambiguity Lexicon Flags ({vagueTerms.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {vagueTerms.map((flag) => (
              <button
                key={flag.id}
                type="button"
                onClick={() => onJumpToQuote(flag.id)}
                title={flag.explanation}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-900 shadow-2xs transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
              >
                <span className="font-mono font-semibold">&ldquo;{flag.quote}&rdquo;</span>
                <span className="text-[11px] text-amber-700">
                  ({flag.category})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Missing Decisions (Risk-Ranked) */}
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800">
          <ShieldAlert className="h-4 w-4 text-rose-600" aria-hidden="true" />
          Missing Decisions ({missing.length})
        </h3>
        <div className="space-y-2">
          {missing.map((m) => {
            const gain = impactMap.get(m.fieldKey) ?? 0;
            const badgeClass =
              m.risk === "High"
                ? "bg-rose-100 text-rose-800 border-rose-200"
                : m.risk === "Medium"
                ? "bg-amber-100 text-amber-800 border-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200";
            return (
              <div
                key={m.id}
                className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3 dark:border-rose-900/60 dark:bg-rose-950/20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {m.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {gain > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        +{gain}% Readiness
                      </span>
                    )}
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                    >
                      {m.risk} Risk
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {m.whyItMatters}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Candidate Architecture Suggestions (Non-Hallucinated Agency Hints) */}
      {archSuggestions.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <Cpu className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Candidate Architecture Hints ({archSuggestions.length})
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Agency Suggestion · Not Client-Stated
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {archSuggestions.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {s.area}
                  </span>
                  <code className="rounded bg-white px-1.5 py-0.5 text-[10px] text-indigo-600 dark:bg-slate-900 dark:text-indigo-400">
                    &ldquo;{s.triggerEvidence}&rdquo;
                  </code>
                </div>
                <p className="mt-1 font-semibold text-blue-700 dark:text-blue-400">
                  {s.recommendation}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {s.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Expandable Verbatim Verification Ledger */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60">
        <button
          type="button"
          onClick={() => setShowLedger((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Verbatim Verification Ledger ({confirmed.length + unclear.length}{" "}
            offsets verified)
          </span>
          {showLedger ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showLedger && (
          <div className="border-t border-slate-200 p-3 dark:border-slate-800">
            <div className="max-h-48 overflow-y-auto">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="text-slate-400">
                  <tr>
                    <th className="pb-1.5">Span</th>
                    <th className="pb-1.5">Type</th>
                    <th className="pb-1.5">Verbatim Quote</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {[...confirmed, ...unclear].map((item) => (
                    <tr key={item.id}>
                      <td className="py-1.5 pr-2 text-slate-500">
                        [{item.startIndex}..{item.endIndex}]
                      </td>
                      <td className="py-1.5 pr-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === "confirmed"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-1.5 text-slate-800 dark:text-slate-200">
                        &ldquo;{item.quote}&rdquo;
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
