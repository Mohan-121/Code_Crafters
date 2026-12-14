import { describe, expect, it } from "vitest";
import { buildBriefAnalysis } from "../src/lib/brief-engine";
import {
  detectScopeContradictions,
  recommendArchitectureOptions,
} from "../src/lib/contradiction-detector";
import {
  computeRiskRadar,
  getMissingDecisionImpacts,
} from "../src/lib/risk-radar";

describe("Scope Contradiction & Feasibility Detector", () => {
  it("flags timeline vs complexity conflict on urgent SaaS/booking request", () => {
    const analysis = buildBriefAnalysis(
      "Need a SaaS web app with login, Stripe payment, and dashboard by tomorrow."
    );
    const conflicts = detectScopeContradictions(analysis);
    expect(
      conflicts.some((c) => c.id === "conflict-timeline-complexity")
    ).toBe(true);
  });

  it("flags budget vs scope mismatch on low budget web app", () => {
    const analysis = buildBriefAnalysis(
      "Build a full e-commerce web app with checkout and user accounts, budget is $300."
    );
    const conflicts = detectScopeContradictions(analysis);
    expect(conflicts.some((c) => c.id === "conflict-budget-scope")).toBe(
      true
    );
  });

  it("recommends architecture hints only from confirmed text triggers", () => {
    const analysis = buildBriefAnalysis(
      "We need a dental booking app with patient login and Stripe checkout."
    );
    const recs = recommendArchitectureOptions(analysis);
    expect(recs.some((r) => r.id === "arch-auth")).toBe(true);
    expect(recs.some((r) => r.id === "arch-payments")).toBe(true);
    expect(recs.some((r) => r.id === "arch-booking")).toBe(true);
  });
});

describe("5-Axis Discovery Risk Radar & Rubric Impacts", () => {
  it("computes 5 bounded axes between 0 and 100", () => {
    const analysis = buildBriefAnalysis(
      "Build a modern website quickly for my bakery."
    );
    const axes = computeRiskRadar(analysis);
    expect(axes).toHaveLength(5);
    for (const axis of axes) {
      expect(axis.score).toBeGreaterThanOrEqual(0);
      expect(axis.score).toBeLessThanOrEqual(100);
    }
  });

  it("computes positive readiness impact weights for missing decisions", () => {
    const analysis = buildBriefAnalysis("Need a simple landing page.");
    const impacts = getMissingDecisionImpacts(analysis);
    expect(impacts.get("timeline")).toBeGreaterThan(0);
    expect(impacts.get("budget")).toBeGreaterThan(0);
  });
});
