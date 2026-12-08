"use client";

import { useState } from "react";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";
import {
  ExportFormat,
  formatQuestionsForCopy,
  QuestionTone,
} from "@/lib/formatters";
import { ClientQuestionItem } from "@/lib/types";

interface ClientQuestionsTabProps {
  questions: ClientQuestionItem[];
  onToggleQuestion: (id: string) => void;
  onUpdateQuestionText: (id: string, tone: QuestionTone, text: string) => void;
}

export function ClientQuestionsTab({
  questions,
  onToggleQuestion,
  onUpdateQuestionText,
}: ClientQuestionsTabProps) {
  const [tone, setTone] = useState<QuestionTone>("friendly");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("plain");
  const [copied, setCopied] = useState(false);

  const selectedCount = questions.filter((q) => q.included).length;

  const handleCopy = async () => {
    const text = formatQuestionsForCopy(questions, tone, exportFormat);
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Dual-Tone & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs"
          role="group"
          aria-label="Question tone selector"
        >
          <button
            type="button"
            onClick={() => setTone("friendly")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition ${
              tone === "friendly"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Friendly Chat
          </button>
          <button
            type="button"
            onClick={() => setTone("formal")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition ${
              tone === "formal"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Professional Email
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setExportFormat("plain")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                exportFormat === "plain"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Plain Text
            </button>
            <button
              type="button"
              onClick={() => setExportFormat("markdown")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                exportFormat === "markdown"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Markdown
            </button>
          </div>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied ({selectedCount})
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Questions ({selectedCount})
              </>
            )}
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-xs font-medium text-emerald-800">
          All key rubric decisions are confirmed! No clarifying questions needed.
        </div>
      ) : (
        <div className="space-y-2.5">
          {questions.map((q) => {
            const riskStyle =
              q.risk === "High"
                ? "bg-rose-100 text-rose-800 border-rose-200"
                : q.risk === "Medium"
                ? "bg-amber-100 text-amber-800 border-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200";

            const textValue = tone === "friendly" ? q.friendlyText : q.formalText;

            return (
              <div
                key={q.id}
                className={`rounded-xl border p-3 transition ${
                  q.included
                    ? "border-slate-200 bg-white"
                    : "border-slate-200/70 bg-slate-50 opacity-65"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={q.included}
                      onChange={() => onToggleQuestion(q.id)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    {q.topic}
                  </label>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${riskStyle}`}
                  >
                    {q.risk} Risk
                  </span>
                </div>

                <textarea
                  rows={2}
                  value={textValue}
                  onChange={(e) =>
                    onUpdateQuestionText(q.id, tone, e.target.value)
                  }
                  aria-label={`Clarifying question for ${q.topic}`}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50/50 p-2 text-xs leading-relaxed text-slate-800 focus:border-blue-400 focus:bg-white focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
