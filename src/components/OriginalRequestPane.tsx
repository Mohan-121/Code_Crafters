"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, FileText, Loader2, Mic, MicOff, PenLine, Radio, Sparkles } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SAMPLE_PRESETS } from "@/data/sample-presets";
import { VagueTermFlag, VerifiedEvidenceItem } from "@/lib/types";

const LIVE_CALL_SCRIPT =
  "Hi! Thanks for hopping on this call. We're launching a wellness booking web app called AuraCare. We need patient login, an appointment calendar, and Stripe payments for consultation fees. Target launch is in 5 weeks and our budget is around $4,500. We already have our logo and brand colors, and we want you to host it on Vercel.";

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
  const { toast } = useApp();
  const [isDictating, setIsDictating] = useState(false);
  const [isSimulatingCall, setIsSimulatingCall] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const handleToggleDictation = () => {
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      toast("Voice dictation is not supported in this browser.", "error");
      return;
    }

    const rec = new SpeechRec() as {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const transcript = last?.[0]?.transcript?.trim();
      if (transcript) {
        onSourceTextChange(
          sourceText ? `${sourceText.trim()} ${transcript}` : transcript
        );
      }
    };
    rec.onerror = () => setIsDictating(false);
    rec.onend = () => setIsDictating(false);
    recognitionRef.current = rec;
    setIsDictating(true);
    rec.start();
    toast("Listening... speak your client notes", "info");
  };

  const handleSimulateLiveCall = () => {
    if (isSimulatingCall) return;
    setIsSimulatingCall(true);
    onViewModeChange("edit");
    const words = LIVE_CALL_SCRIPT.split(" ");
    let idx = 0;
    onSourceTextChange("");
    const timer = setInterval(() => {
      idx += 2;
      const chunk = words.slice(0, idx).join(" ");
      onSourceTextChange(chunk);
      if (idx >= words.length) {
        clearInterval(timer);
        setIsSimulatingCall(false);
        onAnalyze(LIVE_CALL_SCRIPT);
      }
    }, 85);
  };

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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            1. Original Client Request
          </h2>
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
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
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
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
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            Evidence View
          </button>
        </div>
      </div>

      {/* Sample Presets */}
      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-slate-800"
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
              className="w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleDictation}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    isDictating
                      ? "border-rose-300 bg-rose-50 text-rose-700 animate-pulse"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {isDictating ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5 text-blue-600" />
                  )}
                  {isDictating ? "Stop Dictation" : "Dictate Call"}
                </button>
                <button
                  type="button"
                  disabled={isSimulatingCall || isAnalyzing}
                  onClick={handleSimulateLiveCall}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Radio className="h-3.5 w-3.5 text-emerald-600" />
                  {isSimulatingCall ? "Streaming Call..." : "Simulate Live Call"}
                </button>
              </div>
              <button
                type="button"
                disabled={!sourceText.trim() || isAnalyzing || isSimulatingCall}
                onClick={() => onAnalyze()}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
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
            <span className="text-[11px] text-slate-500">
              {sourceText.trim().length} characters • Treated as untrusted data
            </span>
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
