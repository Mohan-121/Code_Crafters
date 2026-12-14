"use client";

import { Calculator, Plus, ShieldAlert, Sparkles, Trash2 } from "lucide-react";
import {
  computeEstimateTotals,
  CurrencyCode,
  formatCurrencyAmount,
  MilestonePhase,
  ProjectEstimate,
} from "@/lib/estimator";

const COMMON_SCOPE_ADDONS = [
  { name: "Add-On: Auth & Role-Based Access", summary: "User signup, login, password reset, and roles", hours: 12 },
  { name: "Add-On: Payment Gateway", summary: "Stripe / Razorpay checkout + webhook handling", hours: 10 },
  { name: "Add-On: Headless CMS / Blog", summary: "Editable blog posts, categories, and media", hours: 8 },
  { name: "Add-On: Admin Analytics Dashboard", summary: "Charts, CSV export, and activity metrics", hours: 14 },
  { name: "Add-On: Multi-Language (i18n)", summary: "Localized copy and language switcher", hours: 12 },
];

interface MilestonesTabProps {
  estimate: ProjectEstimate;
  highRiskCount?: number;
  onChange: (next: ProjectEstimate) => void;
}

export function MilestonesTab({
  estimate,
  highRiskCount = 0,
  onChange,
}: MilestonesTabProps) {
  const totals = computeEstimateTotals(estimate);
  const recommendedBuffer =
    highRiskCount >= 3 ? 25 : highRiskCount >= 1 ? 15 : 10;

  const updatePhase = (
    id: string,
    patch: Partial<MilestonePhase>
  ) => {
    onChange({
      ...estimate,
      phases: estimate.phases.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    });
  };

  const addPhase = () => {
    onChange({
      ...estimate,
      phases: [
        ...estimate.phases,
        {
          id: `phase-${Date.now()}`,
          name: `Phase ${estimate.phases.length + 1}: Additional Scope`,
          deliverableSummary: "Custom milestone deliverable",
          hours: 8,
        },
      ],
    });
  };

  const removePhase = (id: string) => {
    onChange({
      ...estimate,
      phases: estimate.phases.filter((p) => p.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Calculator className="h-4 w-4 text-blue-600" />
            Milestones &amp; Pricing Estimator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust hours, rate, and contingency buffer. Totals automatically
            sync into your Proposal / SOW.
          </p>
        </div>
        <button
          type="button"
          onClick={addPhase}
          className="inline-flex items-center gap-1 rounded-lg brand-gradient px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Phase
        </button>
      </div>

      {/* Rate & Contingency Controls */}
      {estimate.contingencyPercent < recommendedBuffer && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs dark:border-amber-900/60 dark:bg-amber-950/30">
          <span className="inline-flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            <strong>{highRiskCount} High-Risk gap(s)</strong> detected —
            recommended contingency buffer is{" "}
            <strong>{recommendedBuffer}%</strong>.
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({ ...estimate, contingencyPercent: recommendedBuffer })
            }
            className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
          >
            Apply {recommendedBuffer}% Buffer
          </button>
        </div>
      )}

      {/* Live Scope Add-On Simulator */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/50">
        <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          Live Scope Add-On Simulator (Click to Price)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_SCOPE_ADDONS.map((addon) => (
            <button
              key={addon.name}
              type="button"
              onClick={() =>
                onChange({
                  ...estimate,
                  phases: [
                    ...estimate.phases,
                    {
                      id: `addon-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                      name: addon.name,
                      deliverableSummary: addon.summary,
                      hours: addon.hours,
                    },
                  ],
                })
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700"
            >
              + {addon.name.replace("Add-On: ", "")} ({addon.hours}h)
            </button>
          ))}
        </div>
      </div>

      {/* Rate & Contingency Controls */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Currency
          </label>
          <select
            value={estimate.currency}
            onChange={(e) =>
              onChange({
                ...estimate,
                currency: e.target.value as CurrencyCode,
              })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Hourly Rate
          </label>
          <input
            type="number"
            min={0}
            value={estimate.hourlyRate}
            onChange={(e) =>
              onChange({
                ...estimate,
                hourlyRate: Number(e.target.value) || 0,
              })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Contingency Buffer (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            value={estimate.contingencyPercent}
            onChange={(e) =>
              onChange({
                ...estimate,
                contingencyPercent: Number(e.target.value) || 0,
              })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      {/* Phase List */}
      <div className="space-y-3">
        {estimate.phases.map((phase) => (
          <div
            key={phase.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={phase.name}
                onChange={(e) =>
                  updatePhase(phase.id, { name: e.target.value })
                }
                aria-label="Milestone name"
                className="flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:text-white dark:focus:bg-slate-900"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1 text-xs text-slate-500">
                  Hours:
                  <input
                    type="number"
                    min={0}
                    value={phase.hours}
                    onChange={(e) =>
                      updatePhase(phase.id, {
                        hours: Number(e.target.value) || 0,
                      })
                    }
                    className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>
                <span className="w-20 text-right text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {formatCurrencyAmount(
                    Math.round(phase.hours * estimate.hourlyRate),
                    estimate.currency
                  )}
                </span>
                {estimate.phases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePhase(phase.id)}
                    aria-label={`Remove ${phase.name}`}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            <input
              type="text"
              value={phase.deliverableSummary}
              onChange={(e) =>
                updatePhase(phase.id, { deliverableSummary: e.target.value })
              }
              aria-label="Milestone deliverable summary"
              className="mt-2 w-full rounded-lg border border-transparent bg-white/80 px-2 py-1 text-xs text-slate-600 focus:border-blue-500 focus:outline-none dark:bg-slate-900/80 dark:text-slate-300"
            />
          </div>
        ))}
      </div>

      {/* Totals Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 text-xs sm:grid-cols-4">
          <div>
            <p className="text-slate-500">Total Hours</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
              {totals.totalHours} hrs
            </p>
          </div>
          <div>
            <p className="text-slate-500">Subtotal</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
              {formatCurrencyAmount(totals.subtotal, estimate.currency)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">
              Buffer ({estimate.contingencyPercent}%)
            </p>
            <p className="mt-0.5 text-base font-bold text-amber-600">
              {formatCurrencyAmount(totals.contingencyAmount, estimate.currency)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Total Estimate</p>
            <p className="brand-gradient-text mt-0.5 text-lg font-extrabold">
              {formatCurrencyAmount(totals.grandTotal, estimate.currency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
