import { describe, expect, it } from "vitest";
import { BENCHMARK_CASES } from "@/data/benchmark-cases";
import { buildBriefAnalysis } from "@/lib/brief-engine";
import { formatBriefForCopy } from "@/lib/formatters";
import { mergeClientReply } from "@/lib/reply-merger";
import { appendDiscoverySnapshot, createInitialSnapshot } from "@/lib/timeline";
import { Pass1Extraction } from "@/lib/types";

describe("BriefReady 30-Case Anti-Hallucination & Stage 3 Benchmark", () => {
  it("contains exactly 30 benchmark cases", () => {
    expect(BENCHMARK_CASES).toHaveLength(30);
  });

  for (const testCase of BENCHMARK_CASES) {
    it(`verifies 100% verbatim quote accuracy & 0% hallucinations for ${testCase.id}`, () => {
      const result = buildBriefAnalysis(testCase.input);

      // 1. Project type classification
      expect(result.projectType).toBe(testCase.expectedProjectType);

      // 2. Every Confirmed & Unclear item MUST have an exact verbatim quote & valid offsets
      for (const item of [...result.confirmed, ...result.unclear]) {
        expect(item.quote.length).toBeGreaterThan(0);
        const sliced = testCase.input.slice(item.startIndex, item.endIndex);
        expect(sliced).toBe(item.quote);
      }

      // 3. Expected vague terms are flagged
      const flaggedTerms = result.vagueTerms.map((v) => v.term);
      for (const expectedVague of testCase.expectedVagueTerms) {
        expect(flaggedTerms).toContain(expectedVague);
      }

      // 4. Unresolved fields MUST remain "To be confirmed" (never invented)
      for (const fieldKey of testCase.mustRemainTbcFields) {
        const field = result.briefFields.find((f) => f.key === fieldKey);
        expect(field, `Field ${fieldKey} missing in ${testCase.id}`).toBeDefined();
        expect(
          field?.status,
          `Field ${fieldKey} (${field?.value}) in ${testCase.id}`
        ).toBe("missing");
        expect(field?.value).toBe("To be confirmed");
      }
    });
  }

  it("Pass 2 deterministic verifier rejects fabricated LLM quotes", () => {
    const sourceText = "Build a modern website quickly for my bakery.";
    const hallucinatedPass1: Pass1Extraction = {
      projectType: "Marketing Site",
      confirmed: [
        {
          id: "c1",
          category: "Deliverable",
          label: "Deliverable: Website",
          quote: "website",
          fieldKey: "deliverable",
        },
        {
          id: "c2",
          category: "Scope",
          label: "Scope: 5-page layout with SEO",
          quote: "5-page layout with SEO", // Fabricated! Not in sourceText
          fieldKey: "scopeAndPages",
        },
      ],
      unclear: [
        {
          id: "u1",
          category: "Timeline",
          label: "Timeline: 2 weeks",
          quote: "within 2 weeks", // Fabricated! Not in sourceText
          fieldKey: "timeline",
        },
      ],
    };

    const result = buildBriefAnalysis(sourceText, hallucinatedPass1, "llm-verified");

    expect(result.confirmed).toHaveLength(1);
    expect(result.confirmed[0].quote).toBe("website");
    expect(result.unclear).toHaveLength(0);
    expect(result.rejectedHallucinations).toHaveLength(2);

    const scopeField = result.briefFields.find((f) => f.key === "scopeAndPages");
    expect(scopeField?.value).toBe("To be confirmed");
  });

  it("Client-Reply Merger resolves To be confirmed fields and increases Readiness Score", () => {
    const initial = buildBriefAnalysis("Build a modern website quickly for my bakery.");
    const initialScore = initial.readinessScore;

    const merged = mergeClientReply(
      initial,
      "We need 5 pages with a contact form and menu by May 20, budget is $1,500 and we will provide the copy."
    );

    expect(merged.resolvedFields.length).toBeGreaterThanOrEqual(3);
    expect(merged.updatedResult.readinessScore).toBeGreaterThan(initialScore);

    const budgetField = merged.updatedResult.briefFields.find(
      (f) => f.key === "budget"
    );
    expect(budgetField?.status).toBe("confirmed");
    expect(budgetField?.citations).toContain("$1,500");
  });

  it("Stage 3: Multi-Turn Discovery Timeline records versioned diffs and Readiness progression", () => {
    const v1Analysis = buildBriefAnalysis("Build a modern website quickly for my bakery.");
    const v1Snap = createInitialSnapshot(v1Analysis);

    expect(v1Snap.version).toBe(1);
    expect(v1Snap.diffs).toHaveLength(0);

    const replyText = "We need 5 pages by May 20, budget is $1,500.";
    const merged = mergeClientReply(v1Analysis, replyText);
    const timeline = appendDiscoverySnapshot(
      [v1Snap],
      "reply_merged",
      "Merged client reply",
      merged.updatedResult,
      replyText
    );

    expect(timeline).toHaveLength(2);
    const v2Snap = timeline[1];
    expect(v2Snap.version).toBe(2);
    expect(v2Snap.readinessScore).toBeGreaterThan(v1Snap.readinessScore);
    expect(v2Snap.diffs.some((d) => d.key === "budget" && d.newStatus === "confirmed")).toBe(true);
    expect(v2Snap.diffs.some((d) => d.key === "timeline" && d.newCitations.includes("by May 20"))).toBe(true);
  });

  it("Stage 3: Effort-Band Estimator & Scope-Guardrail Clauses derive strictly from confirmed features & missing risks", () => {
    const complexWebApp = buildBriefAnalysis(
      "Build a booking web app with patient login, appointment calendar, and payment integration."
    );

    expect(complexWebApp.effortSummary.band).toBe("High");
    expect(complexWebApp.effortSummary.drivers.length).toBeGreaterThanOrEqual(2);
    for (const drv of complexWebApp.effortSummary.drivers) {
      expect(complexWebApp.sourceText.toLowerCase()).toContain(drv.citation.toLowerCase());
    }

    // Missing revisionRounds / contentOwnership / domainAndHosting should trigger guardrail clauses
    const clauseIds = complexWebApp.guardrailClauses.map((c) => c.id);
    expect(clauseIds).toContain("guard-revision-cap");
    expect(clauseIds).toContain("guard-asset-delay");
    expect(clauseIds).toContain("guard-hosting-ownership");

    const markdown = formatBriefForCopy(
      complexWebApp.projectType,
      complexWebApp.readinessScore,
      complexWebApp.briefFields,
      complexWebApp.checklist,
      "markdown",
      complexWebApp.effortSummary,
      complexWebApp.guardrailClauses
    );
    expect(markdown).toContain("Estimated Effort Band:");
    expect(markdown).toContain("## Scope Guardrail Clauses");
  });

  it("Stage 3: Multilingual / Hinglish chat detection flags Hinglish hints & preserves verbatim quotes", () => {
    const hinglish = buildBriefAnalysis(
      "Bhai meri bakery ke liye ek achha sa website banana hai jaldi, simple sa design aur WhatsApp button chahiye kal tak."
    );

    expect(hinglish.detectedLanguageHints).toContain("Hinglish / Informal Chat");
    expect(hinglish.confirmed.some((c) => c.quote === "WhatsApp button")).toBe(true);
    expect(hinglish.confirmed.some((c) => c.quote === "meri bakery ke liye")).toBe(true);
  });
});
