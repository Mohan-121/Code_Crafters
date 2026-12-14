"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Gauge,
  ListChecks,
  Plus,
  Printer,
  Quote,
  Shield,
} from "lucide-react";
import { formatGuardrailClausesForCopy } from "@/lib/effort-guardrails";
import { ExportFormat, formatBriefForCopy } from "@/lib/formatters";
import {
  BriefField,
  BriefFieldKey,
  DeliverableChecklistItem,
  EffortEstimateSummary,
  ProjectType,
  ScopeGuardrailClause,
} from "@/lib/types";

interface EditableBriefTabProps {
  projectType: ProjectType;
  readinessScore: number;
  fields: BriefField[];
  checklist: DeliverableChecklistItem[];
  effortSummary: EffortEstimateSummary;
  guardrailClauses: ScopeGuardrailClause[];
  onUpdateField: (key: BriefFieldKey, newValue: string) => void;
  onToggleChecklist: (id: string) => void;
  onUpdateChecklistText: (id: string, text: string) => void;
  onAddChecklistItem: (text: string) => void;
  onToggleGuardrail: (id: string) => void;
}

export function EditableBriefTab({
  projectType,
  readinessScore,
  fields,
  checklist,
  effortSummary,
  guardrailClauses,
  onUpdateField,
  onToggleChecklist,
  onUpdateChecklistText,
  onAddChecklistItem,
  onToggleGuardrail,
}: EditableBriefTabProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>("markdown");
  const [copied, setCopied] = useState(false);
  const [copiedClauses, setCopiedClauses] = useState(false);
  const [newItemText, setNewItemText] = useState("");

  const handleCopy = async () => {
    const text = formatBriefForCopy(
      projectType,
      readinessScore,
      fields,
      checklist,
      exportFormat,
      effortSummary,
      guardrailClauses
    );
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyClauses = async () => {
    const text = formatGuardrailClausesForCopy(guardrailClauses);
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedClauses(true);
    setTimeout(() => setCopiedClauses(false), 1800);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onAddChecklistItem(newItemText.trim());
    setNewItemText("");
  };

  const bandStyle =
    effortSummary.band === "High"
      ? "bg-rose-100 text-rose-800 border-rose-200"
      : effortSummary.band === "Standard"
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : "bg-emerald-100 text-emerald-800 border-emerald-200";

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-600">
          Human-in-the-Loop: All fields are editable before exporting
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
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
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Brief
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            title="Print or Save as Client-Ready PDF"
          >
            <Printer className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Stage 3 Improvement 2A: Non-Binding Effort-Band & Complexity Drivers */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
            <Gauge className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Complexity &amp; Effort Band (Non-Binding)
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${bandStyle}`}
          >
            {effortSummary.band} Effort
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-600">{effortSummary.summary}</p>
        {effortSummary.drivers.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {effortSummary.drivers.map((drv) => (
              <span
                key={drv.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
              >
                <span>{drv.label}</span>
                <span className="font-mono text-[10px] text-slate-500">
                  (&ldquo;{drv.citation}&rdquo;)
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Editable Brief Fields */}
      <div className="space-y-2.5">
        {fields.map((field) => {
          const isTbc =
            field.value.toLowerCase().includes("to be confirmed") ||
            field.status === "missing";

          const statusBadge =
            field.status === "confirmed"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : field.status === "unclear"
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-slate-100 text-slate-600 border-slate-200";

          return (
            <div
              key={field.key}
              className="rounded-xl border border-slate-200 bg-white p-3 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/10"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`brief-field-${field.key}`}
                  className="text-xs font-semibold text-slate-800"
                >
                  {field.label}
                </label>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusBadge}`}
                >
                  {field.status === "missing" ? "To be confirmed" : field.status}
                </span>
              </div>

              <input
                id={`brief-field-${field.key}`}
                type="text"
                value={field.value}
                onChange={(e) => onUpdateField(field.key, e.target.value)}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none ${
                  isTbc
                    ? "border-amber-200 bg-amber-50/40 font-medium text-amber-900"
                    : "border-slate-200 bg-slate-50/50 text-slate-900 focus:bg-white"
                }`}
              />

              {field.citations.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {field.citations.map((quote, idx) => (
                    <span
                      key={`${field.key}-q-${idx}`}
                      className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
                    >
                      <Quote className="h-2.5 w-2.5" aria-hidden="true" />
                      &ldquo;{quote}&rdquo;
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Editable Deliverables Checklist */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
          <ListChecks className="h-4 w-4 text-blue-600" aria-hidden="true" />
          Deliverables Checklist
        </h3>

        <div className="space-y-2">
          {checklist.map((item) => (
            <div key={item.id} className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id={`chk-${item.id}`}
                checked={item.checked}
                onChange={() => onToggleChecklist(item.id)}
                aria-label={`Mark "${item.text}" complete`}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <input
                type="text"
                value={item.text}
                onChange={(e) => onUpdateChecklistText(item.id, e.target.value)}
                aria-label="Deliverable item"
                className="flex-1 rounded-lg border border-transparent bg-slate-50/70 px-2.5 py-1 text-xs text-slate-800 hover:border-slate-200 focus:border-blue-400 focus:bg-white focus:outline-none"
              />
              {item.status === "tbc" && (
                <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  TBC
                </span>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add custom deliverable item..."
            aria-label="New deliverable item"
            className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </form>
      </div>

      {/* Stage 3 Improvement 2B: Scope-Guardrail Clauses */}
      {guardrailClauses.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
              <Shield className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Scope-Guardrail Clauses ({guardrailClauses.filter((c) => c.included).length})
            </h3>
            <button
              type="button"
              onClick={handleCopyClauses}
              disabled={guardrailClauses.filter((c) => c.included).length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-45"
            >
              {copiedClauses ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  Copied Clauses
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy Guardrails
                </>
              )}
            </button>
          </div>

          <div className="space-y-2.5">
            {guardrailClauses.map((clause) => (
              <label
                key={clause.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition ${
                  clause.included
                    ? "border-slate-200 bg-slate-50/50"
                    : "border-slate-100 bg-slate-50/20 opacity-60"
                }`}
              >
                <input
                  type="checkbox"
                  checked={clause.included}
                  onChange={() => onToggleGuardrail(clause.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-900">
                      {clause.title}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">
                      Triggered by {clause.triggerRisk} Risk gap
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {clause.clauseText}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
