"use client";

import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Quote,
  ShieldAlert,
} from "lucide-react";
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

  return (
    <div className="space-y-5">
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
            const badgeClass =
              m.risk === "High"
                ? "bg-rose-100 text-rose-800 border-rose-200"
                : m.risk === "Medium"
                ? "bg-amber-100 text-amber-800 border-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200";
            return (
              <div
                key={m.id}
                className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {m.title}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                  >
                    {m.risk} Risk
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{m.whyItMatters}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
