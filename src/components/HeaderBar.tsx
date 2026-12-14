"use client";

import {
  CheckCircle2,
  Globe,
  History,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ProjectType } from "@/lib/types";

interface HeaderBarProps {
  hasAnalysis: boolean;
  readinessScore: number;
  projectType?: ProjectType;
  analysisMode?: "deterministic" | "llm-verified";
  detectedLanguageHints?: string[];
  timelineCount: number;
  onOpenTimeline: () => void;
  onOpenReplyMerger: () => void;
  onClearSession: () => void;
}

export function HeaderBar({
  hasAnalysis,
  readinessScore,
  projectType,
  analysisMode,
  detectedLanguageHints = [],
  timelineCount,
  onOpenTimeline,
  onOpenReplyMerger,
  onClearSession,
}: HeaderBarProps) {
  const scoreColor =
    readinessScore >= 75
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : readinessScore >= 40
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-rose-50 text-rose-700 border-rose-200";

  const isMultilingual = detectedLanguageHints.length > 1;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                BriefReady
              </h1>
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 sm:inline-block">
                Zero-Hallucination Brief Review
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Privacy by Default: drafts stay in your browser (localStorage)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAnalysis && (
            <>
              {projectType && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  {projectType}
                </span>
              )}

              {isMultilingual && (
                <span
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700"
                  title={detectedLanguageHints.join(", ")}
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  Hinglish / Chat
                </span>
              )}

              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${scoreColor}`}
                aria-label={`Brief Readiness Score: ${readinessScore} percent`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Readiness: {readinessScore}%</span>
              </div>

              <span
                className="hidden rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 xl:inline-block"
                title="Every quote is verified deterministically against the pasted text"
              >
                {analysisMode === "llm-verified"
                  ? "LLM + Verbatim Verified"
                  : "Deterministic Verified"}
              </span>

              <button
                type="button"
                onClick={onOpenTimeline}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                <History className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                Timeline (v{Math.max(1, timelineCount)})
              </button>

              <button
                type="button"
                onClick={onOpenReplyMerger}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Merge Client Reply
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClearSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            title="Clear pasted text and local draft"
          >
            <Trash2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Clear Session
          </button>
        </div>
      </div>
    </header>
  );
}
