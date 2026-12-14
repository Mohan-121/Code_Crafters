"use client";

import { useState } from "react";
import { CheckCircle2, PhoneCall, Sparkles, X } from "lucide-react";
import { MissingDecisionItem } from "@/lib/types";

interface MeetingModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  missingQuestions: MissingDecisionItem[];
  onFinishAndMerge: (compiledReply: string) => void;
}

export function MeetingModeModal({
  isOpen,
  onClose,
  missingQuestions,
  onFinishAndMerge,
}: MeetingModeModalProps) {
  const [notes, setNotes] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const answeredEntries = missingQuestions.filter(
    (q) => (notes[q.id] || "").trim().length > 0
  );

  const handleFinish = () => {
    if (answeredEntries.length === 0) return;
    const compiled = answeredEntries
      .map((q) => `${q.title}: ${(notes[q.id] || "").trim()}`)
      .join("\n");
    onFinishAndMerge(compiled);
    setNotes({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-mode-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white">
              <PhoneCall className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="meeting-mode-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Live Discovery Meeting Mode
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Capture spoken client answers inline during Zoom/Meet calls,
                then auto-merge into Timeline.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close meeting mode"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            Answered on this call:{" "}
            <strong className="text-slate-900 dark:text-white">
              {answeredEntries.length} / {missingQuestions.length}
            </strong>
          </span>
          <span className="text-[11px] text-slate-400">
            Unanswered items remain in Client Questions
          </span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {missingQuestions.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-sm text-emerald-800">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
              All discovery questions are already resolved!
            </div>
          ) : (
            missingQuestions.map((q, idx) => {
              const isAnswered = (notes[q.id] || "").trim().length > 0;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3.5 transition ${
                    isAnswered
                      ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20"
                      : "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {q.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        q.risk === "High"
                          ? "bg-rose-100 text-rose-700"
                          : q.risk === "Medium"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {q.risk} Risk
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Ask: &ldquo;{q.questionFriendly}&rdquo;
                  </p>
                  <textarea
                    rows={2}
                    value={notes[q.id] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Type client's spoken answer here..."
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={answeredEntries.length === 0}
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-45"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Finish Call &amp; Auto-Merge ({answeredEntries.length})
          </button>
        </div>
      </div>
    </div>
  );
}
