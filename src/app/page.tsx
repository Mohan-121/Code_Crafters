"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  FileCheck2,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { ClientQuestionsTab } from "@/components/ClientQuestionsTab";
import { EditableBriefTab } from "@/components/EditableBriefTab";
import { HeaderBar } from "@/components/HeaderBar";
import { OriginalRequestPane } from "@/components/OriginalRequestPane";
import { PrintableBriefSheet } from "@/components/PrintableBriefSheet";
import { ReplyMergerModal } from "@/components/ReplyMergerModal";
import { TimelineAuditModal } from "@/components/TimelineAuditModal";
import { TriageCiteTab } from "@/components/TriageCiteTab";
import { calculateReadinessScore } from "@/lib/brief-engine";
import { QuestionTone } from "@/lib/formatters";
import { mergeClientReply } from "@/lib/reply-merger";
import { appendDiscoverySnapshot, createInitialSnapshot } from "@/lib/timeline";
import {
  BriefAnalysisResult,
  BriefFieldKey,
  DiscoverySnapshot,
} from "@/lib/types";

const STORAGE_KEY = "briefready_session_v2";

type RightTab = "triage" | "brief" | "questions";

export default function HomePage() {
  const [sourceText, setSourceText] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysisResult | null>(null);
  const [timeline, setTimeline] = useState<DiscoverySnapshot[]>([]);
  const [viewMode, setViewMode] = useState<"edit" | "evidence">("edit");
  const [activeTab, setActiveTab] = useState<RightTab>("triage");
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(
    null
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [mergeNotice, setMergeNotice] = useState<string | null>(null);
  const hasHydratedRef = useRef(false);

  // Hydrate from browser localStorage on mount (Privacy by Default)
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as {
            sourceText: string;
            analysis: BriefAnalysisResult | null;
            timeline?: DiscoverySnapshot[];
          };
          if (parsed.sourceText) setSourceText(parsed.sourceText);
          if (parsed.analysis) {
            setAnalysis(parsed.analysis);
            setViewMode("evidence");
            setTimeline(
              parsed.timeline && parsed.timeline.length > 0
                ? parsed.timeline
                : [createInitialSnapshot(parsed.analysis)]
            );
          }
        }
      } catch {
        // Ignore corrupt localStorage
      } finally {
        hasHydratedRef.current = true;
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist session to localStorage after initial hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      if (!sourceText && !analysis) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ sourceText, analysis, timeline })
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [sourceText, analysis, timeline]);

  const handleAnalyze = async (textOverride?: string) => {
    const textToAnalyze = (textOverride ?? sourceText).trim();
    if (!textToAnalyze) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setMergeNotice(null);
    setActiveHighlightId(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceText: textToAnalyze }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Analysis failed.");
        return;
      }

      const analyzed = data as BriefAnalysisResult;
      setAnalysis(analyzed);
      setTimeline([createInitialSnapshot(analyzed)]);
      setViewMode("evidence");
      setActiveTab("triage");
    } catch {
      setErrorMsg("Network error while analyzing request.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClearSession = () => {
    setSourceText("");
    setAnalysis(null);
    setTimeline([]);
    setViewMode("edit");
    setActiveTab("triage");
    setActiveHighlightId(null);
    setErrorMsg(null);
    setMergeNotice(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleJumpToQuote = (id: string) => {
    setViewMode("evidence");
    setActiveHighlightId(id);
  };

  const handleUpdateBriefField = (key: BriefFieldKey, newValue: string) => {
    if (!analysis) return;
    const updatedFields = analysis.briefFields.map((f) => {
      if (f.key !== key) return f;
      const isTbc =
        !newValue.trim() ||
        newValue.trim().toLowerCase() === "to be confirmed";
      return {
        ...f,
        value: newValue,
        status: isTbc ? ("missing" as const) : ("confirmed" as const),
        isEdited: true,
      };
    });

    const newScore = calculateReadinessScore(
      updatedFields,
      analysis.projectType
    );
    const nextAnalysis: BriefAnalysisResult = {
      ...analysis,
      briefFields: updatedFields,
      readinessScore: newScore,
    };

    setAnalysis(nextAnalysis);

    // Record manual edit snapshot if latest snapshot is already manual_edit on same key?
    // Update the latest snapshot in-place if it's a consecutive manual_edit, or append a new snapshot!
    setTimeline((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.kind === "manual_edit") {
        const previousBase = prev[prev.length - 2] ?? last;
        const recomputed = appendDiscoverySnapshot(
          prev.slice(0, -1),
          "manual_edit",
          `Manual edit updated brief fields (Readiness ${previousBase.readinessScore}% -> ${newScore}%)`,
          nextAnalysis
        );
        return recomputed;
      }
      return appendDiscoverySnapshot(
        prev,
        "manual_edit",
        `Manual edit updated brief fields (Readiness ${analysis.readinessScore}% -> ${newScore}%)`,
        nextAnalysis
      );
    });
  };

  const handleToggleChecklist = (id: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      checklist: analysis.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    });
  };

  const handleUpdateChecklistText = (id: string, text: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      checklist: analysis.checklist.map((item) =>
        item.id === id ? { ...item, text } : item
      ),
    });
  };

  const handleAddChecklistItem = (text: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      checklist: [
        ...analysis.checklist,
        {
          id: `chk-custom-${Date.now()}`,
          text,
          checked: false,
          status: "confirmed",
        },
      ],
    });
  };

  const handleToggleGuardrail = (id: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      guardrailClauses: analysis.guardrailClauses.map((c) =>
        c.id === id ? { ...c, included: !c.included } : c
      ),
    });
  };

  const handleToggleQuestion = (id: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      questions: analysis.questions.map((q) =>
        q.id === id ? { ...q, included: !q.included } : q
      ),
    });
  };

  const handleUpdateQuestionText = (
    id: string,
    tone: QuestionTone,
    text: string
  ) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      questions: analysis.questions.map((q) => {
        if (q.id !== id) return q;
        return tone === "friendly"
          ? { ...q, friendlyText: text }
          : { ...q, formalText: text };
      }),
    });
  };

  const handleMergeReply = (replyText: string) => {
    if (!analysis) return;
    const prevScore = analysis.readinessScore;
    const summary = mergeClientReply(analysis, replyText);
    setAnalysis(summary.updatedResult);
    setTimeline((prev) =>
      appendDiscoverySnapshot(
        prev,
        "reply_merged",
        `Merged client reply: resolved ${summary.resolvedFields.length} field(s) (${prevScore}% -> ${summary.updatedResult.readinessScore}%)`,
        summary.updatedResult,
        replyText.trim()
      )
    );
    setActiveTab("brief");
    if (summary.resolvedFields.length > 0) {
      setMergeNotice(
        `Merged client reply: resolved ${summary.resolvedFields.length} field(s) with ${summary.newCitationsCount} verified quote(s). Readiness Score is now ${summary.updatedResult.readinessScore}%.`
      );
    } else {
      setMergeNotice(
        "No new rubric fields were automatically resolved from that reply—you can edit any brief field directly."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <HeaderBar
        hasAnalysis={Boolean(analysis)}
        readinessScore={analysis?.readinessScore ?? 0}
        projectType={analysis?.projectType}
        analysisMode={analysis?.analysisMode}
        detectedLanguageHints={analysis?.detectedLanguageHints}
        timelineCount={timeline.length}
        onOpenTimeline={() => setIsTimelineOpen(true)}
        onOpenReplyMerger={() => setIsReplyModalOpen(true)}
        onClearSession={handleClearSession}
      />

      <main
        id="main-workspace"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 print:hidden"
      >
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        {mergeNotice && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-900"
          >
            <span>{mergeNotice}</span>
            <button
              type="button"
              onClick={() => setMergeNotice(null)}
              className="ml-4 font-semibold text-blue-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Split-Screen Workspace */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Pane: Original Request & Verbatim Highlights */}
          <div className="lg:col-span-5">
            <OriginalRequestPane
              sourceText={sourceText}
              onSourceTextChange={setSourceText}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              confirmed={analysis?.confirmed ?? []}
              unclear={analysis?.unclear ?? []}
              vagueTerms={analysis?.vagueTerms ?? []}
              activeHighlightId={activeHighlightId}
              onSelectHighlight={setActiveHighlightId}
            />
          </div>

          {/* Right Pane: Triage & Cite / Editable Brief / Client Questions */}
          <section
            aria-label="Verified Brief Workspace"
            className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7"
          >
            {!analysis ? (
              <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Paste a client message or pick a sample preset
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                  BriefReady separates confirmed facts from assumptions using
                  two-pass verbatim quote verification. Unresolved items stay
                  marked <code className="rounded bg-slate-100 px-1">To be confirmed</code>,
                  and clarifying questions are ranked by scope-creep risk.
                </p>
              </div>
            ) : (
              <>
                {/* Right Pane Tabs */}
                <div
                  className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-4 pt-3"
                  role="tablist"
                  aria-label="Brief workspace sections"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "triage"}
                    onClick={() => setActiveTab("triage")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-3 text-xs font-semibold transition ${
                      activeTab === "triage"
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    Triage &amp; Cite
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "brief"}
                    onClick={() => setActiveTab("brief")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-3 text-xs font-semibold transition ${
                      activeTab === "brief"
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Editable Brief &amp; Checklist
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "questions"}
                    onClick={() => setActiveTab("questions")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 pb-3 text-xs font-semibold transition ${
                      activeTab === "questions"
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                    Client Questions ({analysis.questions.length})
                  </button>
                </div>

                <div className="flex-1 p-4 sm:p-5">
                  {activeTab === "triage" && (
                    <TriageCiteTab
                      analysis={analysis}
                      activeHighlightId={activeHighlightId}
                      onJumpToQuote={handleJumpToQuote}
                    />
                  )}

                  {activeTab === "brief" && (
                    <EditableBriefTab
                      projectType={analysis.projectType}
                      readinessScore={analysis.readinessScore}
                      fields={analysis.briefFields}
                      checklist={analysis.checklist}
                      effortSummary={analysis.effortSummary}
                      guardrailClauses={analysis.guardrailClauses}
                      onUpdateField={handleUpdateBriefField}
                      onToggleChecklist={handleToggleChecklist}
                      onUpdateChecklistText={handleUpdateChecklistText}
                      onAddChecklistItem={handleAddChecklistItem}
                      onToggleGuardrail={handleToggleGuardrail}
                    />
                  )}

                  {activeTab === "questions" && (
                    <ClientQuestionsTab
                      questions={analysis.questions}
                      onToggleQuestion={handleToggleQuestion}
                      onUpdateQuestionText={handleUpdateQuestionText}
                    />
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Print-Ready PDF Sheet (visible only when window.print() is triggered) */}
      {analysis && <PrintableBriefSheet analysis={analysis} />}

      <ReplyMergerModal
        isOpen={isReplyModalOpen}
        onClose={() => setIsReplyModalOpen(false)}
        onMergeReply={handleMergeReply}
      />

      <TimelineAuditModal
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        timeline={timeline}
      />
    </div>
  );
}
