import {
  BRIEF_FIELD_LABELS,
  getRubricForProjectType,
} from "@/data/completeness-rubrics";
import {
  detectLanguageHints,
  runDeterministicPass1,
} from "@/lib/deterministic-parser";
import {
  computeEffortSummary,
  generateGuardrailClauses,
} from "@/lib/effort-guardrails";
import {
  BriefAnalysisResult,
  BriefField,
  BriefFieldKey,
  ClientQuestionItem,
  DeliverableChecklistItem,
  MissingDecisionItem,
  Pass1Extraction,
  RiskLevel,
  VerifiedEvidenceItem,
} from "@/lib/types";
import {
  detectVagueTerms,
  verifyExtractionVerbatim,
} from "@/lib/verbatim-verifier";

const RISK_ORDER: Record<RiskLevel, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const ALL_FIELD_KEYS: BriefFieldKey[] = [
  "deliverable",
  "targetDomain",
  "scopeAndPages",
  "coreFeatures",
  "timeline",
  "contentOwnership",
  "domainAndHosting",
  "budget",
  "revisionRounds",
  "definitionOfDone",
];

export function calculateReadinessScore(
  briefFields: BriefField[],
  projectType: BriefAnalysisResult["projectType"]
): number {
  const rubric = getRubricForProjectType(projectType);
  const weightMap = new Map<BriefFieldKey, number>();
  for (const r of rubric) {
    weightMap.set(r.fieldKey, r.weight);
  }
  if (!weightMap.has("targetDomain")) {
    weightMap.set("targetDomain", 5);
  }

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const field of briefFields) {
    const w = weightMap.get(field.key) ?? 5;
    totalWeight += w;
    if (field.status === "confirmed") {
      earnedWeight += w;
    } else if (field.status === "unclear") {
      earnedWeight += w * 0.4;
    }
  }

  if (totalWeight === 0) return 0;
  return Math.round((earnedWeight / totalWeight) * 100);
}

/**
 * Converts verified Pass 2 items + Domain-Adaptive Rubric into the complete
 * BriefReady analysis result (including Stage 3 Effort Summary, Guardrail Clauses,
 * and Multilingual hints).
 */
export function buildBriefAnalysis(
  sourceText: string,
  pass1?: Pass1Extraction,
  analysisMode: BriefAnalysisResult["analysisMode"] = "deterministic"
): BriefAnalysisResult {
  const trimmed = sourceText.trim();
  const extraction = pass1 ?? runDeterministicPass1(trimmed);
  const { confirmed, unclear, rejectedHallucinations } =
    verifyExtractionVerbatim(trimmed, extraction);
  const vagueTerms = detectVagueTerms(trimmed);
  const rubric = getRubricForProjectType(extraction.projectType);
  const detectedLanguageHints = detectLanguageHints(trimmed);

  // Group verified items by BriefFieldKey
  const confirmedByField = new Map<BriefFieldKey, VerifiedEvidenceItem[]>();
  const unclearByField = new Map<BriefFieldKey, VerifiedEvidenceItem[]>();

  for (const item of confirmed) {
    if (item.fieldKey) {
      const list = confirmedByField.get(item.fieldKey) ?? [];
      list.push(item);
      confirmedByField.set(item.fieldKey, list);
    }
  }
  for (const item of unclear) {
    if (item.fieldKey) {
      const list = unclearByField.get(item.fieldKey) ?? [];
      list.push(item);
      unclearByField.set(item.fieldKey, list);
    }
  }

  // Build Editable Brief Fields (never invent facts; unresolved = "To be confirmed")
  const briefFields: BriefField[] = ALL_FIELD_KEYS.map((key) => {
    const confItems = confirmedByField.get(key) ?? [];
    const uncItems = unclearByField.get(key) ?? [];

    if (confItems.length > 0) {
      const summary = confItems
        .map((i) => i.label.replace(/^[^:]+:\s*/i, ""))
        .join("; ");
      return {
        key,
        label: BRIEF_FIELD_LABELS[key],
        value: summary,
        status: "confirmed",
        citations: confItems.map((i) => i.quote),
      };
    }

    if (uncItems.length > 0) {
      const summary = uncItems
        .map((i) => `${i.label.replace(/^[^:]+:\s*/i, "")} (To be confirmed)`)
        .join("; ");
      return {
        key,
        label: BRIEF_FIELD_LABELS[key],
        value: summary,
        status: "unclear",
        citations: uncItems.map((i) => i.quote),
      };
    }

    return {
      key,
      label: BRIEF_FIELD_LABELS[key],
      value: "To be confirmed",
      status: "missing",
      citations: [],
    };
  });

  // Identify Missing Decisions from the Domain-Adaptive Rubric
  const missing: MissingDecisionItem[] = [];
  for (const req of rubric) {
    const hasConfirmed = (confirmedByField.get(req.fieldKey)?.length ?? 0) > 0;
    if (!hasConfirmed) {
      missing.push({
        id: `miss-${req.fieldKey}`,
        fieldKey: req.fieldKey,
        title: req.title,
        risk: req.risk,
        whyItMatters: req.whyItMatters,
        questionFriendly: req.questionFriendly,
        questionFormal: req.questionFormal,
      });
    }
  }

  // Sort Missing items by Scope-Creep Risk (High -> Medium -> Low)
  missing.sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk]);

  // Build Deliverables Checklist (confirmed items + To be confirmed placeholders)
  const checklist: DeliverableChecklistItem[] = [];
  for (const item of confirmed) {
    if (
      item.category === "Deliverable" ||
      item.category === "Feature" ||
      item.category === "Scope"
    ) {
      checklist.push({
        id: `chk-${item.id}`,
        text: item.label.replace(/^(Deliverable|Feature|Scope):\s*/i, ""),
        checked: true,
        status: "confirmed",
        citation: item.quote,
      });
    }
  }

  const tbcChecklistCandidates: Array<{
    fieldKey: BriefFieldKey;
    text: string;
  }> = [
    { fieldKey: "scopeAndPages", text: "Page count & sitemap — To be confirmed" },
    { fieldKey: "contentOwnership", text: "Copy & imagery delivery — To be confirmed" },
    { fieldKey: "domainAndHosting", text: "Domain & hosting setup — To be confirmed" },
    { fieldKey: "definitionOfDone", text: "Launch & acceptance criteria — To be confirmed" },
  ];

  for (const cand of tbcChecklistCandidates) {
    if ((confirmedByField.get(cand.fieldKey)?.length ?? 0) === 0) {
      checklist.push({
        id: `chk-tbc-${cand.fieldKey}`,
        text: cand.text,
        checked: false,
        status: "tbc",
      });
    }
  }

  // Build Prioritised Client Questions (sorted by Risk)
  const questions: ClientQuestionItem[] = missing.map((m, idx) => ({
    id: `q-${m.fieldKey}-${idx + 1}`,
    fieldKey: m.fieldKey,
    risk: m.risk,
    topic: m.title,
    friendlyText: m.questionFriendly,
    formalText: m.questionFormal,
    included: m.risk === "High" || idx < 6,
  }));

  const readinessScore = calculateReadinessScore(
    briefFields,
    extraction.projectType
  );

  // Stage 3 Improvement 2: Effort-Band Summary & Scope-Guardrail Clauses
  const effortSummary = computeEffortSummary(extraction.projectType, confirmed);
  const guardrailClauses = generateGuardrailClauses(
    missing,
    briefFields,
    extraction.projectType
  );

  return {
    sourceText: trimmed,
    projectType: extraction.projectType,
    analysisMode,
    confirmed,
    unclear,
    vagueTerms,
    missing,
    briefFields,
    checklist,
    questions,
    readinessScore,
    rejectedHallucinations,
    effortSummary,
    guardrailClauses,
    detectedLanguageHints,
  };
}
