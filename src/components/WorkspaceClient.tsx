"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  CheckSquare,
  DollarSign,
  Download,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  GitBranch,
  Link2,
  Loader2,
  MessageSquareText,
  PhoneCall,
  Save,
  Share2,
  ShieldCheck,
  StickyNote,
  Upload,
  User,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { BlueprintTab } from "@/components/BlueprintTab";
import { ClientQuestionsTab } from "@/components/ClientQuestionsTab";
import { EditableBriefTab } from "@/components/EditableBriefTab";
import { HeaderBar } from "@/components/HeaderBar";
import { MeetingModeModal } from "@/components/MeetingModeModal";
import { MilestonesTab } from "@/components/MilestonesTab";
import {
  BriefEventItem,
  BriefNoteItem,
  NotesActivityTab,
} from "@/components/NotesActivityTab";
import { OriginalRequestPane } from "@/components/OriginalRequestPane";
import { PrintableBriefSheet } from "@/components/PrintableBriefSheet";
import { ProposalSowTab } from "@/components/ProposalSowTab";
import { ReadinessGauge } from "@/components/ReadinessGauge";
import { ReplyMergerModal } from "@/components/ReplyMergerModal";
import { SiteNavbar } from "@/components/SiteNavbar";
import { TimelineAuditModal } from "@/components/TimelineAuditModal";
import { TriageCiteTab } from "@/components/TriageCiteTab";
import { SAMPLE_PRESETS } from "@/data/sample-presets";
import { calculateReadinessScore } from "@/lib/brief-engine";
import { createDefaultEstimate, ProjectEstimate } from "@/lib/estimator";
import { QuestionTone } from "@/lib/formatters";
import { calculateScopeCreepSavings } from "@/lib/roi-calculator";
import { mergeClientReply } from "@/lib/reply-merger";
import { appendDiscoverySnapshot, createInitialSnapshot } from "@/lib/timeline";
import {
  BriefAnalysisResult,
  BriefFieldKey,
  DiscoverySnapshot,
} from "@/lib/types";

const STORAGE_KEY = "briefready_session_v2";
type RightTab = "triage" | "brief" | "questions" | "blueprint" | "milestones" | "proposal" | "notes";

interface ClientResponseItem {
  id: string;
  clientName: string;
  answers: Array<{ question: string; answer: string }>;
  merged: boolean;
  createdAt: string;
}

interface WorkspaceClientProps {
  briefId?: string;
  initialPresetId?: string | null;
  initialTemplateText?: string | null;
  initialTemplateTitle?: string | null;
  initialTab?: RightTab | null;
}

export function WorkspaceClient({
  briefId,
  initialPresetId,
  initialTemplateText,
  initialTemplateTitle,
  initialTab,
}: WorkspaceClientProps) {
  const { toast } = useApp();
  const [title, setTitle] = useState(initialTemplateTitle || "Untitled Project Brief");
  const [clientName, setClientName] = useState("");
  const [clientCompany, setClientCompany] = useState("");
  const [targetBudget, setTargetBudget] = useState("");
  const [approvedBy, setApprovedBy] = useState<string | null>(null);
  const [approvedAt, setApprovedAt] = useState<string | null>(null);
  const [notes, setNotes] = useState<BriefNoteItem[]>([]);
  const [events, setEvents] = useState<BriefEventItem[]>([]);
  const [estimate, setEstimate] = useState<ProjectEstimate | null>(null);
  const [sourceText, setSourceText] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysisResult | null>(null);
  const [timeline, setTimeline] = useState<DiscoverySnapshot[]>([]);
  const [viewMode, setViewMode] = useState<"edit" | "evidence">("edit");
  const [activeTab, setActiveTab] = useState<RightTab>(initialTab || "triage");

  useEffect(() => {
    if (initialTab) {
      Promise.resolve().then(() => setActiveTab(initialTab));
    }
  }, [initialTab]);
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingBrief, setIsLoadingBrief] = useState(Boolean(briefId));
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isMeetingModeOpen, setIsMeetingModeOpen] = useState(false);
  const [mergeNotice, setMergeNotice] = useState<string | null>(null);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [clientResponses, setClientResponses] = useState<ClientResponseItem[]>([]);
  const hasHydratedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAnalyze = useCallback(
    async (textOverride?: string) => {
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
        setEstimate((prev) => prev ?? createDefaultEstimate(analyzed));
        setTimeline([createInitialSnapshot(analyzed)]);
        setViewMode("evidence");
        setActiveTab(initialTab || "triage");
      } catch {
        setErrorMsg("Network error while analyzing request.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    [sourceText, initialTab]
  );

  // Hydrate either from DB (when briefId is present) or localStorage / URL preset
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (briefId) {
        try {
          const res = await fetch(`/api/briefs/${briefId}`, {
            cache: "no-store",
          });
          if (!res.ok) {
            if (!cancelled) setErrorMsg("Could not load this brief.");
            return;
          }
          const data = (await res.json()) as {
            brief: {
              title: string;
              sourceText: string;
              analysis: BriefAnalysisResult | null;
              timeline: DiscoverySnapshot[];
              estimate: ProjectEstimate | null;
              shareToken: string | null;
              clientName: string;
              clientCompany: string;
              targetBudget: string;
              approvedBy: string | null;
              approvedAt: string | null;
              updatedAt: string;
            };
            clientResponses: ClientResponseItem[];
            notes: BriefNoteItem[];
            events: BriefEventItem[];
          };
          if (cancelled) return;
          setTitle(data.brief.title);
          setSourceText(data.brief.sourceText);
          setAnalysis(data.brief.analysis);
          setTimeline(data.brief.timeline ?? []);
          setEstimate(
            data.brief.estimate ??
              (data.brief.analysis
                ? createDefaultEstimate(data.brief.analysis)
                : null)
          );
          setShareToken(data.brief.shareToken);
          setClientName(data.brief.clientName || "");
          setClientCompany(data.brief.clientCompany || "");
          setTargetBudget(data.brief.targetBudget || "");
          setApprovedBy(data.brief.approvedBy);
          setApprovedAt(data.brief.approvedAt);
          setLastSavedAt(data.brief.updatedAt);
          setClientResponses(data.clientResponses ?? []);
          setNotes(data.notes ?? []);
          setEvents(data.events ?? []);
          if (data.brief.analysis) {
            setViewMode("evidence");
          } else if (data.brief.sourceText.trim().length > 0) {
            void handleAnalyze(data.brief.sourceText);
          }
        } catch {
          if (!cancelled) setErrorMsg("Failed to load brief from database.");
        } finally {
          if (!cancelled) {
            setIsLoadingBrief(false);
            hasHydratedRef.current = true;
          }
        }
        return;
      }

      // Guest / Preset / Template mode
      if (initialTemplateText) {
        setSourceText(initialTemplateText);
        hasHydratedRef.current = true;
        void handleAnalyze(initialTemplateText);
        return;
      }

      if (initialPresetId) {
        const preset = SAMPLE_PRESETS.find((p) => p.id === initialPresetId);
        if (preset) {
          setTitle(preset.label);
          setSourceText(preset.text);
          hasHydratedRef.current = true;
          void handleAnalyze(preset.text);
          return;
        }
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && !cancelled) {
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
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [briefId, initialPresetId, initialTemplateText]);

  // Save to DB (debounced) or localStorage
  const saveBriefToDb = useCallback(
    async (markResponseMergedId?: string, logEventMessage?: string) => {
      if (!briefId || !hasHydratedRef.current) return;
      setIsSaving(true);
      try {
        const score = analysis
          ? calculateReadinessScore(analysis.briefFields, analysis.projectType)
          : 0;
        const res = await fetch(`/api/briefs/${briefId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim() || "Untitled Project Brief",
            projectType: analysis?.projectType ?? "General Web Project",
            sourceText,
            analysisJson: analysis ? JSON.stringify(analysis) : null,
            timelineJson: JSON.stringify(timeline),
            estimateJson: estimate ? JSON.stringify(estimate) : null,
            readinessScore: score,
            status: score >= 75 ? "ready" : analysis ? "review" : "draft",
            clientName,
            clientCompany,
            targetBudget,
            markResponseMergedId,
            logEventMessage,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { updatedAt: string };
          setLastSavedAt(data.updatedAt);
        }
      } finally {
        setIsSaving(false);
      }
    },
    [briefId, title, sourceText, analysis, timeline, estimate, clientName, clientCompany, targetBudget]
  );

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    if (briefId) {
      const timer = setTimeout(() => {
        void saveBriefToDb();
      }, 900);
      return () => clearTimeout(timer);
    }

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
  }, [briefId, title, sourceText, analysis, timeline, estimate, clientName, clientCompany, targetBudget, saveBriefToDb]);

  const handleClearSession = () => {
    setSourceText("");
    setAnalysis(null);
    setTimeline([]);
    setViewMode("edit");
    setActiveTab("triage");
    setActiveHighlightId(null);
    setErrorMsg(null);
    setMergeNotice(null);
    if (!briefId) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  };

  const handleJumpToQuote = (id: string) => {
    setViewMode("evidence");
    setActiveHighlightId(id);
  };

  const handleUpdateField = (key: BriefFieldKey, newValue: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const updatedFields = prev.briefFields.map((field) => {
        if (field.key !== key) return field;
        const trimmed = newValue.trim();
        const isMissing =
          !trimmed || trimmed.toLowerCase() === "to be confirmed";
        return {
          ...field,
          value: trimmed || "To be confirmed",
          status: isMissing ? ("missing" as const) : ("confirmed" as const),
          isEdited: true,
        };
      });
      const updatedScore = calculateReadinessScore(
        updatedFields,
        prev.projectType
      );
      return {
        ...prev,
        briefFields: updatedFields,
        readinessScore: updatedScore,
      };
    });
  };

  const handleToggleChecklist = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        ),
      };
    });
  };

  const handleUpdateChecklistText = (id: string, text: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, text } : item
        ),
      };
    });
  };

  const handleAddChecklistItem = (text: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: [
          ...prev.checklist,
          { id: `custom-${Date.now()}`, text, checked: true, status: "confirmed" },
        ],
      };
    });
  };

  const handleToggleGuardrail = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        guardrailClauses: prev.guardrailClauses.map((clause) =>
          clause.id === id ? { ...clause, included: !clause.included } : clause
        ),
      };
    });
  };

  const handleToggleQuestion = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === id ? { ...q, included: !q.included } : q
        ),
      };
    });
  };

  const handleUpdateQuestionText = (
    id: string,
    tone: QuestionTone,
    text: string
  ) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) => {
          if (q.id !== id) return q;
          return tone === "friendly"
            ? { ...q, friendlyText: text }
            : { ...q, formalText: text };
        }),
      };
    });
  };

  const handleMergeReply = (
    replyText: string,
    responseIdToMarkMerged?: string
  ) => {
    if (!analysis) return;
    const { updatedResult, resolvedFields, newCitationsCount } =
      mergeClientReply(analysis, replyText);

    const updatedSourceText = `${sourceText}\n\n--- Client Follow-Up ---\n${replyText.trim()}`;
    setSourceText(updatedSourceText);
    setAnalysis(updatedResult);
    const summaryText = `Merged client reply (${resolvedFields.length} field(s) resolved, ${newCitationsCount} new quote(s))`;
    setTimeline((prev) =>
      appendDiscoverySnapshot(
        prev,
        "reply_merged",
        summaryText,
        updatedResult,
        replyText.trim().slice(0, 160)
      )
    );
    setViewMode("evidence");
    setActiveTab("brief");
    setMergeNotice(
      resolvedFields.length > 0
        ? `Merged client reply! Confirmed ${resolvedFields.length} additional brief field(s). Readiness is now ${updatedResult.readinessScore}%.`
        : `Appended client reply to source text and refreshed analysis. Readiness is ${updatedResult.readinessScore}%.`
    );

    if (responseIdToMarkMerged) {
      setClientResponses((prev) =>
        prev.map((r) =>
          r.id === responseIdToMarkMerged ? { ...r, merged: true } : r
        )
      );
      void saveBriefToDb(responseIdToMarkMerged);
    } else if (briefId) {
      void saveBriefToDb(undefined, summaryText);
    }
    toast("Client reply merged into brief", "success");
  };

  const handleToggleShare = async () => {
    if (!briefId) return;
    const action = shareToken ? "disable" : "enable";
    const res = await fetch(`/api/briefs/${briefId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shareAction: action }),
    });
    if (res.ok) {
      const data = (await res.json()) as { shareToken: string | null };
      setShareToken(data.shareToken);
      toast(
        data.shareToken ? "Client portal enabled" : "Client portal disabled",
        "info"
      );
    }
  };

  const handleCopyShareLink = async () => {
    if (!shareToken) return;
    const url = `${window.location.origin}/share/${shareToken}`;
    await navigator.clipboard.writeText(url);
    setShareCopied(true);
    toast("Portal link copied to clipboard", "success");
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (text.trim()) {
      setSourceText(text.slice(0, 15000));
      setViewMode("edit");
    }
    e.target.value = "";
  };

  const handleExportJson = () => {
    if (!analysis) return;
    const blob = new Blob(
      [JSON.stringify({ title, sourceText, analysis, timeline }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "brief"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const readinessScore = analysis
    ? calculateReadinessScore(analysis.briefFields, analysis.projectType)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <SiteNavbar />

      {/* Workspace Sub-Toolbar */}
      <div className="border-b border-slate-200 bg-white/90 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/90 print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {briefId && (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            )}
            {briefId ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Brief title"
                className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-slate-900 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none dark:text-white dark:focus:bg-slate-950"
              />
            ) : (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Guest Sandbox ·{" "}
                <Link href="/register" className="text-blue-600 hover:underline">
                  Sign up free
                </Link>{" "}
                to save &amp; share client portals
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .txt/.md
            </button>

            {analysis && (
              <>
                <button
                  type="button"
                  onClick={() => setIsMeetingModeOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg brand-gradient px-2.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:brightness-110"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Live Call Mode
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
              </>
            )}

            {briefId && (
              <>
                <button
                  type="button"
                  onClick={handleToggleShare}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    shareToken
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {shareToken ? "Portal Active" : "Share Client Portal"}
                </button>

                {shareToken && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      {shareCopied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                      {shareCopied ? "Copied!" : "Copy Portal Link"}
                    </button>
                    <Link
                      href={`/share/${shareToken}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview
                    </Link>
                  </>
                )}

                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  {isSaving ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                    </>
                  ) : lastSavedAt ? (
                    <>
                      <Save className="h-3 w-3 text-emerald-500" /> Saved
                    </>
                  ) : null}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <HeaderBar
        hasAnalysis={Boolean(analysis)}
        readinessScore={readinessScore}
        projectType={analysis?.projectType}
        analysisMode={analysis?.analysisMode}
        detectedLanguageHints={analysis?.detectedLanguageHints}
        timelineCount={timeline.length}
        onOpenTimeline={() => setIsTimelineOpen(true)}
        onOpenReplyMerger={() => setIsReplyModalOpen(true)}
        onClearSession={handleClearSession}
      />

      <main
        id="main-content"
        className="mx-auto max-w-7xl px-4 py-6 sm:px-6 print:hidden"
      >
        {isLoadingBrief ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            {/* Client / Deal Metadata Bar (Saved Briefs) */}
            {briefId && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <User className="h-3.5 w-3.5" />
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Client Name"
                      className="w-32 rounded-md border border-transparent bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:bg-slate-950 dark:text-slate-100"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Building2 className="h-3.5 w-3.5" />
                    <input
                      type="text"
                      value={clientCompany}
                      onChange={(e) => setClientCompany(e.target.value)}
                      placeholder="Company"
                      className="w-32 rounded-md border border-transparent bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:bg-slate-950 dark:text-slate-100"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <DollarSign className="h-3.5 w-3.5" />
                    <input
                      type="text"
                      value={targetBudget}
                      onChange={(e) => setTargetBudget(e.target.value)}
                      placeholder="Target Budget"
                      className="w-28 rounded-md border border-transparent bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:bg-slate-950 dark:text-slate-100"
                    />
                  </label>
                </div>

                {approvedBy && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approved by {approvedBy}
                    {approvedAt
                      ? ` on ${new Date(approvedAt).toLocaleDateString()}`
                      : ""}
                  </span>
                )}
              </div>
            )}

            {/* Pending Client Portal Responses Banner */}
            {clientResponses.filter((r) => !r.merged).length > 0 && (
              <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
                  New Client Q&amp;A Response Received!
                </p>
                {clientResponses
                  .filter((r) => !r.merged)
                  .map((resp) => {
                    const formatted = resp.answers
                      .map((a) => `${a.question}\nAnswer: ${a.answer}`)
                      .join("\n\n");
                    return (
                      <div
                        key={resp.id}
                        className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white/80 p-3 text-xs dark:bg-slate-900/80"
                      >
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {resp.clientName}
                          </span>{" "}
                          submitted {resp.answers.length} answer(s) on{" "}
                          {new Date(resp.createdAt).toLocaleString()}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMergeReply(formatted, resp.id)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                        >
                          Merge Answers into Brief
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {errorMsg}
              </div>
            )}

            {mergeNotice && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                <span>{mergeNotice}</span>
                <button
                  type="button"
                  onClick={() => setMergeNotice(null)}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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

              <div className="lg:col-span-7">
                {!analysis ? (
                  <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                      Paste a client request to start triage
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                      BriefReady separates confirmed facts from assumptions.
                      Every cited fact highlights verbatim in the source text—we
                      never invent timelines, budgets, or tech stacks.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ReadinessGauge
                      score={readinessScore}
                      highRiskCount={
                        analysis.missing.filter((m) => m.risk === "High").length
                      }
                      mediumRiskCount={
                        analysis.missing.filter((m) => m.risk === "Medium")
                          .length
                      }
                      lowRiskCount={
                        analysis.missing.filter((m) => m.risk === "Low").length
                      }
                      {...calculateScopeCreepSavings(
                        analysis,
                        estimate?.hourlyRate ?? 75
                      )}
                    />
                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div
                      role="tablist"
                      aria-label="Brief analysis views"
                      className="flex flex-wrap border-b border-slate-200 px-3 pt-2 dark:border-slate-800"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "triage"}
                        onClick={() => setActiveTab("triage")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "triage"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <CheckSquare className="h-4 w-4" aria-hidden="true" />
                        Triage &amp; Cite
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {analysis.confirmed.length} / {analysis.missing.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "brief"}
                        onClick={() => setActiveTab("brief")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "brief"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                        Editable Brief
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "questions"}
                        onClick={() => setActiveTab("questions")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "questions"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <MessageSquareText
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                        Client Questions
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          {
                            analysis.questions.filter((q) => q.included)
                              .length
                          }
                        </span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "blueprint"}
                        onClick={() => setActiveTab("blueprint")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "blueprint"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <GitBranch className="h-4 w-4" aria-hidden="true" />
                        Blueprint
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "milestones"}
                        onClick={() => setActiveTab("milestones")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "milestones"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <Calculator className="h-4 w-4" aria-hidden="true" />
                        Estimate
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "proposal"}
                        onClick={() => setActiveTab("proposal")}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                          activeTab === "proposal"
                            ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                            : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                        Proposal / SOW
                      </button>

                      {briefId && (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeTab === "notes"}
                          onClick={() => setActiveTab("notes")}
                          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                            activeTab === "notes"
                              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                              : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                          }`}
                        >
                          <StickyNote className="h-4 w-4" aria-hidden="true" />
                          Notes &amp; Activity
                          {notes.length > 0 && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {notes.length}
                            </span>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="p-5">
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
                          readinessScore={readinessScore}
                          fields={analysis.briefFields}
                          checklist={analysis.checklist}
                          effortSummary={analysis.effortSummary}
                          guardrailClauses={analysis.guardrailClauses}
                          onUpdateField={handleUpdateField}
                          onToggleChecklist={handleToggleChecklist}
                          onUpdateChecklistText={handleUpdateChecklistText}
                          onAddChecklistItem={handleAddChecklistItem}
                          onToggleGuardrail={handleToggleGuardrail}
                        />
                      )}

                      {activeTab === "questions" && (
                        <ClientQuestionsTab
                          questions={analysis.questions}
                          analysis={analysis}
                          onToggleQuestion={handleToggleQuestion}
                          onUpdateQuestionText={handleUpdateQuestionText}
                        />
                      )}

                      {activeTab === "blueprint" && (
                        <BlueprintTab analysis={analysis} />
                      )}

                      {activeTab === "milestones" && estimate && (
                        <MilestonesTab
                          estimate={estimate}
                          highRiskCount={
                            analysis.missing.filter((m) => m.risk === "High")
                              .length
                          }
                          onChange={setEstimate}
                        />
                      )}

                      {activeTab === "proposal" && (
                        <ProposalSowTab
                          title={title}
                          clientName={clientName}
                          clientCompany={clientCompany}
                          targetBudget={targetBudget}
                          analysis={analysis}
                          estimate={estimate}
                        />
                      )}

                      {activeTab === "notes" && briefId && (
                        <NotesActivityTab
                          briefId={briefId}
                          notes={notes}
                          events={events}
                          onNoteAdded={(n) => setNotes((prev) => [n, ...prev])}
                          onNoteDeleted={(id) =>
                            setNotes((prev) => prev.filter((n) => n.id !== id))
                          }
                        />
                      )}
                    </div>
                  </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {analysis && <PrintableBriefSheet analysis={analysis} />}

      <ReplyMergerModal
        isOpen={isReplyModalOpen}
        onClose={() => setIsReplyModalOpen(false)}
        onMergeReply={(text) => handleMergeReply(text)}
      />

      <TimelineAuditModal
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        timeline={timeline}
      />

      <MeetingModeModal
        isOpen={isMeetingModeOpen}
        onClose={() => setIsMeetingModeOpen(false)}
        missingQuestions={analysis?.missing ?? []}
        onFinishAndMerge={(text) => handleMergeReply(text)}
      />
    </div>
  );
}
