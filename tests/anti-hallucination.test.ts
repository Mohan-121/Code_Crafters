import { describe, expect, it } from "vitest";
import { BENCHMARK_CASES } from "@/data/benchmark-cases";
import { buildBriefAnalysis } from "@/lib/brief-engine";
import { mergeClientReply } from "@/lib/reply-merger";
import { Pass1Extraction } from "@/lib/types";

describe("BriefReady 20-Case Anti-Hallucination Benchmark", () => {
  it("contains exactly 20 benchmark cases", () => {
    expect(BENCHMARK_CASES).toHaveLength(20);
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
        expect(field?.status, `Field ${fieldKey} (${field?.value}) in ${testCase.id}`).toBe("missing");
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
});
