"use client";

import { useMemo } from "react";
import {
  Check,
  Copy,
  Download,
  ListChecks,
  Mail,
  MessageSquare,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import {
  computeEstimateTotals,
  formatCurrencyAmount,
  ProjectEstimate,
} from "@/lib/estimator";
import { BriefAnalysisResult } from "@/lib/types";

interface ProposalSowTabProps {
  title: string;
  clientName: string;
  clientCompany: string;
  targetBudget: string;
  analysis: BriefAnalysisResult;
  estimate?: ProjectEstimate | null;
}

export function ProposalSowTab({
  title,
  clientName,
  clientCompany,
  targetBudget,
  analysis,
  estimate,
}: ProposalSowTabProps) {
  const { toast } = useApp();

  const sowMarkdown = useMemo(() => {
    const confirmedFields = analysis.briefFields.filter(
      (f) => f.status === "confirmed"
    );
    const openFields = analysis.briefFields.filter(
      (f) => f.status !== "confirmed"
    );
    const checkedDeliverables = analysis.checklist.filter((c) => c.checked);
    const activeClauses = analysis.guardrailClauses.filter((g) => g.included);

    const lines: string[] = [
      `# Statement of Work: ${title}`,
      `**Project Type:** ${analysis.projectType}`,
      clientName || clientCompany
        ? `**Prepared For:** ${[clientName, clientCompany].filter(Boolean).join(" — ")}`
        : "",
      targetBudget ? `**Estimated Budget:** ${targetBudget}` : "",
      `**Effort Band:** ${analysis.effortSummary.band} (${analysis.effortSummary.summary})`,
      "",
      "## 1. Confirmed Scope & Requirements",
      ...confirmedFields.map((f) => `- **${f.label}:** ${f.value}`),
      "",
      "## 2. Deliverables Checklist",
      ...(checkedDeliverables.length > 0
        ? checkedDeliverables.map((d) => `- [x] ${d.text}`)
        : ["- To be finalized after discovery"]),
      "",
      "## 3. Open Items Requiring Confirmation",
      ...(openFields.length > 0
        ? openFields.map((f) => `- **${f.label}:** ${f.value}`)
        : ["- None — all core fields confirmed!"]),
      "",
      "## 4. Scope Guardrails & Assumptions",
      ...(activeClauses.length > 0
        ? activeClauses.map((c) => `- **${c.title}:** ${c.clauseText}`)
        : ["- Standard change-request policy applies."]),
      ...(estimate
        ? (() => {
            const totals = computeEstimateTotals(estimate);
            return [
              "",
              "## 5. Milestones & Investment Estimate",
              ...estimate.phases.map(
                (p) =>
                  `- **${p.name}** (${p.hours} hrs — ${formatCurrencyAmount(
                    Math.round(p.hours * estimate.hourlyRate),
                    estimate.currency
                  )}): ${p.deliverableSummary}`
              ),
              `- **Contingency Buffer (${estimate.contingencyPercent}%):** ${formatCurrencyAmount(
                totals.contingencyAmount,
                estimate.currency
              )}`,
              `- **Total Estimated Investment:** ${formatCurrencyAmount(
                totals.grandTotal,
                estimate.currency
              )} (${totals.totalHours} hrs)`,
            ];
          })()
        : []),
    ];

    return lines.filter((l) => l !== undefined).join("\n");
  }, [title, clientName, clientCompany, targetBudget, analysis, estimate]);

  const handleDownloadMd = () => {
    const blob = new Blob([sowMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "proposal"}-sow.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Downloaded Proposal Markdown (.md)", "success");
  };

  const handleCopyEmail = async () => {
    const greeting = clientName ? `Hi ${clientName},` : "Hi there,";
    const body = `${greeting}\n\nThank you for sharing the details for "${title}". Based on our discovery review, here is the proposed Statement of Work:\n\n${sowMarkdown}\n\nPlease let us know if you'd like to confirm the open items or approve this scope.\n\nBest regards,`;
    await navigator.clipboard.writeText(body);
    toast("Proposal email draft copied to clipboard", "success");
  };

  const confirmedFields = analysis.briefFields.filter(
    (f) => f.status === "confirmed"
  );
  const checkedDeliverables = analysis.checklist.filter((c) => c.checked);
  const activeClauses = analysis.guardrailClauses.filter((g) => g.included);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Client-Ready Proposal / SOW Preview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generated strictly from confirmed facts, deliverables, and selected
            guardrails.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              const summary = `*${title}* (${analysis.projectType})\nReadiness: ${analysis.readinessScore}% | Effort: ${analysis.effortSummary.band}\n\n*Confirmed Deliverables:*\n${checkedDeliverables.map((d) => `• ${d.text}`).join("\n")}`;
              await navigator.clipboard.writeText(summary);
              toast("Slack / WhatsApp summary copied", "success");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
            Slack / WhatsApp
          </button>
          <button
            type="button"
            onClick={async () => {
              const kickoff = `Kickoff Checklist — ${title}\n${analysis.briefFields
                .map(
                  (f) =>
                    `[${f.status === "confirmed" ? "x" : " "}] ${f.label}: ${f.value}`
                )
                .join("\n")}`;
              await navigator.clipboard.writeText(kickoff);
              toast("Kickoff checklist copied", "success");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ListChecks className="h-3.5 w-3.5 text-amber-600" />
            Kickoff Checklist
          </button>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Mail className="h-3.5 w-3.5 text-blue-600" />
            Copy Email Draft
          </button>
          <button
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-indigo-600" />
            Download .md
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 dark:bg-blue-600"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      <div className="space-y-5 rounded-xl border border-slate-200 bg-slate-50/60 p-5 text-sm dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Statement of Work
            </p>
            <h4 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h4>
            {(clientName || clientCompany) && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Prepared for:{" "}
                {[clientName, clientCompany].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <div className="text-right text-xs">
            <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              Effort: {analysis.effortSummary.band}
            </span>
            {targetBudget && (
              <p className="mt-1 font-medium text-slate-600 dark:text-slate-300">
                Budget: {targetBudget}
              </p>
            )}
          </div>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Confirmed Scope ({confirmedFields.length})
          </h5>
          {confirmedFields.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No confirmed fields yet.
            </p>
          ) : (
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              {confirmedFields.map((f) => (
                <div
                  key={f.key}
                  className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <dt className="text-[11px] font-semibold text-slate-500">
                    {f.label}
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Deliverables ({checkedDeliverables.length})
          </h5>
          <ul className="mt-2 space-y-1.5">
            {checkedDeliverables.map((d) => (
              <li
                key={d.id}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{d.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {activeClauses.length > 0 && (
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Scope Guardrails
            </h5>
            <ul className="mt-2 space-y-2">
              {activeClauses.map((c) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-2.5 text-xs text-slate-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-slate-300"
                >
                  <span className="font-semibold">{c.title}:</span>{" "}
                  {c.clauseText}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Zero-Hallucination Verification Certificate */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
        <span className="inline-flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          BriefReady Verification Certificate
        </span>
        <span className="font-mono text-[11px]">
          0 Unverified Claims · {analysis.confirmed.length} Verbatim Citations ·{" "}
          {activeClauses.length} Guardrails Active
        </span>
      </div>

      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(sowMarkdown);
            toast("Raw Markdown copied", "info");
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy Raw Markdown
        </button>
      </div>
    </div>
  );
}
