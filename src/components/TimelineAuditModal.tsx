"use client";

import { ArrowRight, History, Quote, TrendingUp, X } from "lucide-react";
import { DiscoverySnapshot } from "@/lib/types";

interface TimelineAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeline: DiscoverySnapshot[];
}

export function TimelineAuditModal({
  isOpen,
  onClose,
  timeline,
}: TimelineAuditModalProps) {
  if (!isOpen) return null;

  const firstScore = timeline[0]?.readinessScore ?? 0;
  const latestScore = timeline[timeline.length - 1]?.readinessScore ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="timeline-audit-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <div>
              <h2
                id="timeline-audit-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Multi-Turn Discovery Timeline &amp; Diff Audit Trail
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tracks every resolved &ldquo;To be confirmed&rdquo; field and
                citation across discovery rounds
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close timeline modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Readiness Progression Summary */}
        {timeline.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Total Snapshots: <strong>{timeline.length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Readiness Progression: {firstScore}% &rarr; {latestScore}%
            </span>
          </div>
        )}

        {/* Timeline List */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {timeline.length === 0 ? (
            <p className="text-center text-xs text-slate-500">
              No discovery snapshots recorded yet. Analyze a client message to
              start the audit trail.
            </p>
          ) : (
            [...timeline].reverse().map((snap) => {
              const kindBadge =
                snap.kind === "initial"
                  ? "bg-slate-100 text-slate-700 border-slate-200"
                  : snap.kind === "reply_merged"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-amber-50 text-amber-800 border-amber-200";

              const kindLabel =
                snap.kind === "initial"
                  ? "Initial Request"
                  : snap.kind === "reply_merged"
                  ? "Client Reply Merged"
                  : "Manual Brief Edit";

              return (
                <div
                  key={snap.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                        v{snap.version}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${kindBadge}`}
                      >
                        {kindLabel}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(snap.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      Readiness: {snap.readinessScore}%
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-slate-800">
                    {snap.summary}
                  </p>

                  {snap.replySnippet && (
                    <blockquote className="mt-2 rounded-lg border-l-2 border-blue-400 bg-blue-50/50 px-3 py-1.5 font-mono text-[11px] text-slate-700">
                      &ldquo;{snap.replySnippet}&rdquo;
                    </blockquote>
                  )}

                  {snap.diffs.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Field Changes ({snap.diffs.length})
                      </p>
                      {snap.diffs.map((diff) => (
                        <div
                          key={`${snap.id}-${diff.key}`}
                          className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs"
                        >
                          <div className="font-semibold text-slate-800">
                            {diff.label}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 line-through">
                              {diff.previousValue}
                            </span>
                            <ArrowRight
                              className="h-3 w-3 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-800">
                              {diff.newValue}
                            </span>
                          </div>
                          {diff.newCitations.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {diff.newCitations.map((quote, idx) => (
                                <span
                                  key={`${diff.key}-cit-${idx}`}
                                  className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 ring-1 ring-slate-200"
                                >
                                  <Quote className="h-2.5 w-2.5" aria-hidden="true" />
                                  &ldquo;{quote}&rdquo;
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
