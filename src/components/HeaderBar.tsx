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
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
      : readinessScore >= 40
      ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
      : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800";

  const isMultilingual = detectedLanguageHints.length > 1;

  return (
    <header className="sticky top-16 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/90 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-sm dark:from-blue-600 dark:to-indigo-600">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                BriefReady Workspace
              </h1>
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:inline-block">
                Zero-Hallucination Brief Review
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every confirmed fact is cited verbatim from the client request
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAnalysis && (
            <>
              {projectType && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  {projectType}
                </span>
              )}

              {isMultilingual && (
                <span
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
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
                className="hidden rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 xl:inline-block"
                title="Every quote is verified deterministically against the pasted text"
              >
                {analysisMode === "llm-verified"
                  ? "LLM + Verbatim Verified"
                  : "Deterministic Verified"}
              </span>

              <button
                type="button"
                onClick={onOpenTimeline}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <History className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                Timeline (v{Math.max(1, timelineCount)})
              </button>

              <button
                type="button"
                onClick={onOpenReplyMerger}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Merge Client Reply
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClearSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            title="Clear pasted text and local draft"
          >
            <Trash2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            Clear Session
          </button>
        </div>
      </div>
    </header>
  );
}
