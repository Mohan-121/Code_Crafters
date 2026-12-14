import {
  BriefField,
  ComplexityDriver,
  EffortBand,
  EffortEstimateSummary,
  MissingDecisionItem,
  ProjectType,
  ScopeGuardrailClause,
  VerifiedEvidenceItem,
} from "@/lib/types";

/**
 * Derives non-binding Complexity Drivers and Effort Band strictly from
 * verified confirmed features & scope—never inventing prices or timelines.
 */
export function computeEffortSummary(
  projectType: ProjectType,
  confirmed: VerifiedEvidenceItem[]
): EffortEstimateSummary {
  const drivers: ComplexityDriver[] = [];
  let score = 0;

  if (projectType === "Web App" || projectType === "E-Commerce") {
    score += 2;
  } else if (projectType === "UI Redesign") {
    score += 1;
  }

  for (const item of confirmed) {
    const lowerLabel = item.label.toLowerCase();
    const lowerQuote = item.quote.toLowerCase();

    if (
      /login|auth|patient\s+login|admin/.test(lowerLabel) ||
      /login|auth|admin/.test(lowerQuote)
    ) {
      drivers.push({
        id: `drv-${item.id}`,
        label: `${item.label.replace(/^[^:]+:\s*/i, "")} (Auth / Role State)`,
        citation: item.quote,
        impact: "High",
      });
      score += 3;
    } else if (
      /booking|appointment|calendar|payment|checkout|cart/.test(lowerLabel) ||
      /booking|appointment|calendar|payment|checkout|cart/.test(lowerQuote)
    ) {
      drivers.push({
        id: `drv-${item.id}`,
        label: `${item.label.replace(/^[^:]+:\s*/i, "")} (Stateful Workflow)`,
        citation: item.quote,
        impact: "High",
      });
      score += 3;
    } else if (/redesign|revamp|pages?|screens?/.test(lowerLabel)) {
      drivers.push({
        id: `drv-${item.id}`,
        label: item.label.replace(/^[^:]+:\s*/i, ""),
        citation: item.quote,
        impact: "Medium",
      });
      score += 2;
    } else if (item.category === "Feature") {
      drivers.push({
        id: `drv-${item.id}`,
        label: item.label.replace(/^[^:]+:\s*/i, ""),
        citation: item.quote,
        impact: "Low",
      });
      score += 1;
    }
  }

  let band: EffortBand = "Low";
  let summary =
    "Lightweight scope based on confirmed items—pending final page count and missing decisions.";

  if (score >= 5) {
    band = "High";
    summary =
      "High technical complexity driven by stateful flows (auth, booking, payments, or multi-role screens) confirmed in the request.";
  } else if (score >= 2) {
    band = "Standard";
    summary =
      "Standard multi-section or interactive scope based on confirmed deliverables; confirm unresolved gaps before quoting.";
  }

  return { band, summary, drivers };
}

/**
 * Generates copy-ready Scope-Guardrail Clauses tailored to unresolved
 * Missing decisions so freelancers protect timelines and margins.
 */
export function generateGuardrailClauses(
  missing: MissingDecisionItem[],
  briefFields: BriefField[],
  projectType: ProjectType
): ScopeGuardrailClause[] {
  const missingKeys = new Set(missing.map((m) => m.fieldKey));
  const fieldStatus = new Map(briefFields.map((f) => [f.key, f.status]));
  const clauses: ScopeGuardrailClause[] = [];

  if (missingKeys.has("scopeAndPages") || missingKeys.has("coreFeatures")) {
    clauses.push({
      id: "guard-change-request",
      title: "Out-of-Scope Change Request Rule",
      triggerRisk: "High",
      reason: "Page count or functional features are currently To be confirmed.",
      clauseText: `Only the confirmed deliverables and features listed in this ${projectType} brief are included in the base quote. Any additional pages, integrations, or feature changes requested after kickoff will be estimated and approved separately before work begins.`,
      included: true,
    });
  }

  if (missingKeys.has("contentOwnership")) {
    clauses.push({
      id: "guard-asset-delay",
      title: "Content & Asset Delivery Dependency",
      triggerRisk: "High",
      reason: "Copywriting, photos, or brand asset ownership is unresolved.",
      clauseText:
        "The delivery timeline depends on receiving final copy, logo files, and imagery from the client on the agreed schedule. Delays in providing content pause launch milestones day-for-day without penalty to the builder.",
      included: true,
    });
  }

  if (
    missingKeys.has("revisionRounds") ||
    fieldStatus.get("revisionRounds") !== "confirmed"
  ) {
    clauses.push({
      id: "guard-revision-cap",
      title: "Structured Revision Cap",
      triggerRisk: "Medium",
      reason: "Revision rounds are not yet specified in the client request.",
      clauseText:
        "This project includes up to two (2) consolidated rounds of design and copy revisions prior to launch. Additional revision cycles or post-approval redesigns will be billed as an add-on.",
      included: true,
    });
  }

  if (missingKeys.has("domainAndHosting")) {
    clauses.push({
      id: "guard-hosting-ownership",
      title: "Third-Party Domain & Hosting Ownership",
      triggerRisk: "Medium",
      reason: "Domain registration and hosting account responsibility is unclear.",
      clauseText:
        "Domain registration, third-party SaaS subscriptions, and hosting fees are billed directly to the client's own accounts so the client retains full administrative ownership.",
      included: true,
    });
  }

  if (missingKeys.has("definitionOfDone")) {
    clauses.push({
      id: "guard-signoff",
      title: "Acceptance & Launch Sign-Off",
      triggerRisk: "High",
      reason: "Definition of done and final acceptance criteria are missing.",
      clauseText:
        "Project completion is reached once the confirmed deliverables pass responsive desktop/mobile QA and are deployed to the staging or production URL, with client sign-off within 5 business days of delivery.",
      included: true,
    });
  }

  return clauses;
}

export function formatGuardrailClausesForCopy(
  clauses: ScopeGuardrailClause[]
): string {
  const active = clauses.filter((c) => c.included);
  if (active.length === 0) return "";
  return [
    "SCOPE GUARDRAIL CLAUSES",
    "-----------------------",
    ...active.map((c, idx) => `${idx + 1}. ${c.title}: ${c.clauseText}`),
  ].join("\n\n");
}
