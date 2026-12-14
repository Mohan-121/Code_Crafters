"use client";

import { BriefAnalysisResult } from "@/lib/types";

interface PrintableBriefSheetProps {
  analysis: BriefAnalysisResult;
}

/**
 * Print-ready client brief sheet rendered only during window.print() / PDF export.
 */
export function PrintableBriefSheet({ analysis }: PrintableBriefSheetProps) {
  const activeClauses = analysis.guardrailClauses.filter((c) => c.included);

  return (
    <article
      aria-label="Printable Project Brief"
      className="hidden print:block print:bg-white print:p-0 print:text-slate-900"
    >
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              BriefReady &bull; Evidence-Grounded Project Brief
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {analysis.projectType} Brief
            </h1>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold text-slate-900">
              Brief Readiness: {analysis.readinessScore}%
            </div>
            <div className="text-slate-600">
              Effort Band: {analysis.effortSummary.band}
            </div>
            <div className="text-slate-500">
              Generated {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      {/* Original Client Request */}
      <section className="mt-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Source Client Request
        </h2>
        <blockquote className="mt-1 rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs italic text-slate-800">
          &ldquo;{analysis.sourceText}&rdquo;
        </blockquote>
      </section>

      {/* Verified Scope Table */}
      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Verified Scope &amp; Open Decisions
        </h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-100 text-left">
              <th className="p-2 font-semibold">Decision Area</th>
              <th className="p-2 font-semibold">Brief Value</th>
              <th className="p-2 font-semibold">Status &amp; Source Quote</th>
            </tr>
          </thead>
          <tbody>
            {analysis.briefFields.map((field) => (
              <tr key={field.key} className="border-b border-slate-200">
                <td className="p-2 font-medium text-slate-900">{field.label}</td>
                <td className="p-2 text-slate-800">{field.value}</td>
                <td className="p-2 text-slate-600">
                  <span className="font-semibold uppercase">
                    {field.status === "missing" ? "To be confirmed" : field.status}
                  </span>
                  {field.citations.length > 0 && (
                    <span className="ml-1.5 font-mono text-[10px]">
                      ({field.citations.map((q) => `"${q}"`).join(", ")})
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Deliverables Checklist */}
      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Deliverables Checklist
        </h2>
        <ul className="mt-2 space-y-1 text-xs">
          {analysis.checklist.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <span className="font-mono">[{item.checked ? "x" : " "}]</span>
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Complexity Drivers & Scope Guardrails */}
      {activeClauses.length > 0 && (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Scope Guardrail Clauses
          </h2>
          <div className="mt-2 space-y-2 text-xs">
            {activeClauses.map((clause, idx) => (
              <div key={clause.id}>
                <span className="font-semibold">
                  {idx + 1}. {clause.title}:
                </span>{" "}
                <span className="text-slate-700">{clause.clauseText}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
