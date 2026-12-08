"use client";

import { useEffect, useMemo, useRef } from "react";
import { Eye, FileText, Loader2, PenLine, Sparkles } from "lucide-react";
import { SAMPLE_PRESETS } from "@/data/sample-presets";
import { VagueTermFlag, VerifiedEvidenceItem } from "@/lib/types";

export interface HighlightSpan {
  id: string;
  startIndex: number;
  endIndex: number;
  kind: "confirmed" | "unclear" | "vague";
  label: string;
}

interface OriginalRequestPaneProps {
  sourceText: string;
  onSourceTextChange: (text: string) => void;
  onAnalyze: (textOverride?: string) => void;
  isAnalyzing: boolean;
  viewMode: "edit" | "evidence";
  onViewModeChange: (mode: "edit" | "evidence") => void;
  confirmed: VerifiedEvidenceItem[];
  unclear: VerifiedEvidenceItem[];
  vagueTerms: VagueTermFlag[];
  activeHighlightId: string | null;
  onSelectHighlight: (id: string) => void;
}

export function OriginalRequestPane({
  sourceText,
  onSourceTextChange,
  onAnalyze,
  isAnalyzing,
  viewMode,
  onViewModeChange,
  confirmed,
  unclear,
  vagueTerms,
  activeHighlightId,
  onSelectHighlight,
}: OriginalRequestPaneProps) {
  const spanRefs = useRef<Record<string, HTMLElement | null>>({});

  // Build non-overlapping sorted spans for the Evidence View
  const segments = useMemo(() => {
    if (!sourceText) return [];

    const allSpans: HighlightSpan[] = [
      ...confirmed.map((c) => ({
        id: c.id,
        startIndex: c.startIndex,
        endIndex: c.endIndex,
        kind: "confirmed" as const,
        label: c.label,
      })),
      ...unclear.map((u) => ({
        id: u.id,
        startIndex: u.startIndex,
        endIndex: u.endIndex,
        kind: "unclear" as const,
        label: u.label,
      })),
      ...vagueTerms.map((v) => ({
        id: v.id,
        startIndex: v.startIndex,
        endIndex: v.endIndex,
        kind: "vague" as const,
        label: `Vague term: "${v.term}"`,
      })),
    ];

    // Sort by startIndex, preferring confirmed/unclear over duplicate vague spans
    const priority = { confirmed: 0, unclear: 1, vague: 2 };
    allSpans.sort(
      (a, b) =>
        a.startIndex - b.startIndex || priority[a.kind] - priority[b.kind]
    );

    const nonOverlapping: HighlightSpan[] = [];
    let cursor = 0;
    for (const span of allSpans) {
      if (span.startIndex >= cursor && span.endIndex > span.startIndex) {
        nonOverlapping.push(span);
        cursor = span.endIndex;
      }
    }

    const result: Array<
      | { type: "text"; text: string; key: string }
      | { type: "span"; text: string; span: HighlightSpan; key: string }
    > = [];

    let pos = 0;
    for (const span of nonOverlapping) {
      if (span.startIndex > pos) {
        result.push({
          type: "text",
          text: sourceText.slice(pos, span.startIndex),
          key: `txt-${pos}`,
        });
      }
      result.push({
        type: "span",
        text: sourceText.slice(span.startIndex, span.endIndex),
        span,
        key: `spn-${span.id}-${span.startIndex}`,
      });
      pos = span.endIndex;
    }

    if (pos < sourceText.length) {
      result.push({
        type: "text",
        text: sourceText.slice(pos),
        key: `txt-${pos}`,
      });
    }

    return result;
  }, [sourceText, confirmed, unclear, vagueTerms]);

  // Smoothly scroll to the clicked quote in the left pane
  useEffect(() => {
    if (!activeHighlightId || viewMode !== "evidence") return;
    const el = spanRefs.current[activeHighlightId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeHighlightId, viewMode]);

  const hasEvidence =
    confirmed.length > 0 || unclear.length > 0 || vagueTerms.length > 0;

  return (
    <section
      aria-label="Original Client Request"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Pane Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-600" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900">
            1. Original Client Request
          </h2>
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          role="tablist"
          aria-label="Request view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "edit"}
            onClick={() => onViewModeChange("edit")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === "edit"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PenLine className="h-3 w-3" aria-hidden="true" />
            Paste / Edit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "evidence"}
            disabled={!hasEvidence}
            onClick={() => onViewModeChange("evidence")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${
              viewMode === "evidence"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            Evidence View
          </button>
        </div>
      </div>

      {/* Sample Presets */}
      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Load Sample Client Message
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSourceTextChange(preset.text);
                onAnalyze(preset.text);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body: Edit Textarea OR Annotated Evidence Viewer */}
      <div className="flex flex-1 flex-col p-4">
        {viewMode === "edit" ? (
          <div className="flex flex-1 flex-col gap-3">
            <label htmlFor="client-request-input" className="sr-only">
              Paste client WhatsApp, Slack, or email request
            </label>
            <textarea
              id="client-request-input"
              value={sourceText}
              onChange={(e) => onSourceTextChange(e.target.value)}
              placeholder='Paste an informal client message here, e.g. "Build a modern website quickly for my bakery."'
              rows={9}
              className="w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {sourceText.trim().length} characters • Treated as untrusted data
              </span>
              <button
                type="button"
                disabled={!sourceText.trim() || isAnalyzing}
                onClick={() => onAnalyze()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Verifying Quotes...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Analyze & Verify Brief
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-3">
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-200 ring-1 ring-emerald-400" />
                Confirmed Fact
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-200 ring-1 ring-amber-400" />
                Unclear / Vague Term
              </span>
              <span className="ml-auto text-[11px] text-slate-500">
                Click any item on the right to jump to its quote
              </span>
            </div>

            <div
              className="min-h-[220px] flex-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-7 text-slate-800"
              aria-live="polite"
            >
              {segments.map((seg) => {
                if (seg.type === "text") {
                  return <span key={seg.key}>{seg.text}</span>;
                }

                const isActive = activeHighlightId === seg.span.id;
                const styleClass =
                  seg.span.kind === "confirmed"
                    ? "bg-emerald-100 text-emerald-950 border-b-2 border-emerald-500"
                    : "bg-amber-100 text-amber-950 border-b-2 border-amber-500";

                return (
                  <mark
                    key={seg.key}
                    ref={(el) => {
                      spanRefs.current[seg.span.id] = el;
                    }}
                    onClick={() => onSelectHighlight(seg.span.id)}
                    title={seg.span.label}
                    className={`cursor-pointer rounded px-1 py-0.5 transition ${styleClass} ${
                      isActive
                        ? "quote-highlight-active ring-2 ring-blue-600 ring-offset-1"
                        : ""
                    }`}
                  >
                    {seg.text}
                  </mark>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onViewModeChange("edit")}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Edit original request text
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
