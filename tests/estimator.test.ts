import { describe, expect, it } from "vitest";
import { buildBriefAnalysis } from "../src/lib/brief-engine";
import {
  computeEstimateTotals,
  createDefaultEstimate,
  formatCurrencyAmount,
} from "../src/lib/estimator";

describe("Milestones & Pricing Estimator", () => {
  it("generates 3 default phases from analysis", () => {
    const analysis = buildBriefAnalysis(
      "Build a SaaS web app with login, Stripe billing, and dashboard."
    );
    const estimate = createDefaultEstimate(analysis);
    expect(estimate.phases).toHaveLength(3);
    expect(estimate.currency).toBe("USD");
    expect(estimate.hourlyRate).toBeGreaterThan(0);
  });

  it("computes subtotal, contingency buffer, and grand total accurately", () => {
    const totals = computeEstimateTotals({
      currency: "USD",
      hourlyRate: 100,
      contingencyPercent: 20,
      phases: [
        { id: "1", name: "Discovery", deliverableSummary: "", hours: 10 },
        { id: "2", name: "Build", deliverableSummary: "", hours: 30 },
      ],
    });
    expect(totals.totalHours).toBe(40);
    expect(totals.subtotal).toBe(4000);
    expect(totals.contingencyAmount).toBe(800);
    expect(totals.grandTotal).toBe(4800);
  });

  it("formats currencies with proper symbols", () => {
    expect(formatCurrencyAmount(4800, "USD")).toBe("$4,800");
    expect(formatCurrencyAmount(4800, "EUR")).toBe("€4,800");
    expect(formatCurrencyAmount(4800, "GBP")).toBe("£4,800");
    expect(formatCurrencyAmount(4800, "INR")).toBe("₹4,800");
  });
});
