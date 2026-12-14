import { describe, expect, it } from "vitest";
import { buildBriefAnalysis } from "../src/lib/brief-engine";
import { generateNegotiationPlaybook } from "../src/lib/negotiation-playbook";
import { calculateScopeCreepSavings } from "../src/lib/roi-calculator";

describe("Objection & Negotiation Playbook", () => {
  it("generates rush-timeline and vague-revision objections with 3 response angles", () => {
    const analysis = buildBriefAnalysis(
      "Build a modern SaaS web app with login and Stripe checkout by tomorrow."
    );
    const playbook = generateNegotiationPlaybook(analysis);
    expect(playbook.length).toBeGreaterThanOrEqual(2);
    for (const item of playbook) {
      expect(item.phasedMvpReply.length).toBeGreaterThan(10);
      expect(item.firmBoundaryReply.length).toBeGreaterThan(10);
      expect(item.valueUpsellReply.length).toBeGreaterThan(10);
    }
  });
});

describe("Scope-Creep Savings & ROI Calculator", () => {
  it("computes positive hours and dollars protected from caught gaps", () => {
    const analysis = buildBriefAnalysis(
      "Build a modern website quickly for my bakery."
    );
    const savings = calculateScopeCreepSavings(analysis, 100);
    expect(savings.caughtSignals).toBeGreaterThan(0);
    expect(savings.hoursSaved).toBeGreaterThan(0);
    expect(savings.dollarsSaved).toBe(savings.hoursSaved * 100);
  });
});
