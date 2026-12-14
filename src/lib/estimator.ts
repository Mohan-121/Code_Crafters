import { BriefAnalysisResult } from "./types";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR";

export interface MilestonePhase {
  id: string;
  name: string;
  deliverableSummary: string;
  hours: number;
}

export interface ProjectEstimate {
  currency: CurrencyCode;
  hourlyRate: number;
  contingencyPercent: number;
  phases: MilestonePhase[];
}

export interface EstimateTotals {
  totalHours: number;
  subtotal: number;
  contingencyAmount: number;
  grandTotal: number;
}

export function createDefaultEstimate(
  analysis: BriefAnalysisResult
): ProjectEstimate {
  const band = analysis.effortSummary.band;
  const multiplier = band === "High" ? 2 : band === "Standard" ? 1.35 : 1;
  const itemCount = Math.max(1, analysis.checklist.length);

  return {
    currency: "USD",
    hourlyRate: 75,
    contingencyPercent: 15,
    phases: [
      {
        id: "phase-discovery",
        name: "Phase 1: Discovery & Architecture",
        deliverableSummary:
          "Finalize open scope questions, wireframes, and technical plan",
        hours: Math.round(8 * multiplier),
      },
      {
        id: "phase-build",
        name: "Phase 2: Core Implementation",
        deliverableSummary: `${itemCount} confirmed deliverable(s) for ${analysis.projectType}`,
        hours: Math.round((20 + itemCount * 4) * multiplier),
      },
      {
        id: "phase-qa",
        name: "Phase 3: QA, Polish & Launch",
        deliverableSummary:
          "Cross-device testing, performance audit, deployment & handoff",
        hours: Math.round(10 * multiplier),
      },
    ],
  };
}

export function computeEstimateTotals(
  estimate: ProjectEstimate
): EstimateTotals {
  const totalHours = estimate.phases.reduce(
    (sum, p) => sum + Math.max(0, Number(p.hours) || 0),
    0
  );
  const rate = Math.max(0, Number(estimate.hourlyRate) || 0);
  const subtotal = Math.round(totalHours * rate);
  const bufferPct = Math.max(0, Math.min(50, Number(estimate.contingencyPercent) || 0));
  const contingencyAmount = Math.round((subtotal * bufferPct) / 100);
  const grandTotal = subtotal + contingencyAmount;

  return {
    totalHours,
    subtotal,
    contingencyAmount,
    grandTotal,
  };
}

export function formatCurrencyAmount(
  amount: number,
  currency: CurrencyCode
): string {
  const symbols: Record<CurrencyCode, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
  };
  return `${symbols[currency]}${amount.toLocaleString("en-US")}`;
}
