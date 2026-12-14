import { getRubricForProjectType } from "@/data/completeness-rubrics";
import { detectScopeContradictions } from "./contradiction-detector";
import { BriefAnalysisResult, BriefFieldKey } from "./types";

export interface RiskRadarAxis {
  label: string;
  score: number; // 0-100 (higher = healthier / lower risk)
}

export function computeRiskRadar(
  analysis: BriefAnalysisResult
): RiskRadarAxis[] {
  const fieldMap = new Map(analysis.briefFields.map((f) => [f.key, f]));
  const conflicts = detectScopeContradictions(analysis);

  const scoreField = (key: BriefFieldKey) => {
    const f = fieldMap.get(key);
    if (!f) return 20;
    if (f.status === "confirmed") return 95;
    if (f.status === "unclear") return 45;
    return 15;
  };

  const scopeClarity = Math.round(
    (scoreField("deliverable") +
      scoreField("scopeAndPages") +
      scoreField("coreFeatures")) /
      3
  );

  const hasTimelineConflict = conflicts.some(
    (c) => c.id === "conflict-timeline-complexity"
  );
  const timelineRealism = Math.max(
    10,
    scoreField("timeline") - (hasTimelineConflict ? 45 : 0)
  );

  const hasBudgetConflict = conflicts.some(
    (c) => c.id === "conflict-budget-scope"
  );
  const budgetAlignment = Math.max(
    10,
    scoreField("budget") - (hasBudgetConflict ? 45 : 0)
  );

  const assetReadiness = Math.round(
    (scoreField("contentOwnership") + scoreField("domainAndHosting")) / 2
  );

  const vaguePenalty = Math.min(45, analysis.vagueTerms.length * 10);
  const techPredictability = Math.max(
    15,
    100 -
      vaguePenalty -
      (analysis.effortSummary.band === "High" ? 20 : 0)
  );

  return [
    { label: "Scope Clarity", score: scopeClarity },
    { label: "Timeline Realism", score: timelineRealism },
    { label: "Budget Alignment", score: budgetAlignment },
    { label: "Asset Readiness", score: assetReadiness },
    { label: "Tech Predictability", score: techPredictability },
  ];
}

export function getMissingDecisionImpacts(
  analysis: BriefAnalysisResult
): Map<BriefFieldKey, number> {
  const rubric = getRubricForProjectType(analysis.projectType);
  const totalWeight = rubric.reduce((sum, r) => sum + r.weight, 0) || 100;
  const map = new Map<BriefFieldKey, number>();

  for (const r of rubric) {
    map.set(r.fieldKey, Math.round((r.weight / totalWeight) * 100));
  }
  return map;
}
