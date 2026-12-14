import { detectScopeContradictions } from "./contradiction-detector";
import { BriefAnalysisResult } from "./types";

export interface ScopeCreepSavings {
  hoursSaved: number;
  dollarsSaved: number;
  caughtSignals: number;
}

export function calculateScopeCreepSavings(
  analysis: BriefAnalysisResult,
  hourlyRate = 75
): ScopeCreepSavings {
  const conflicts = detectScopeContradictions(analysis);
  const highRiskMissing = analysis.missing.filter((m) => m.risk === "High").length;
  const vagueCount = analysis.vagueTerms.length;

  // Conservative estimate of rework hours prevented by catching gaps pre-build:
  // - 8 hrs per caught contradiction
  // - 3 hrs per high-risk missing decision
  // - 1.5 hrs per ambiguous buzzword
  const hoursSaved = Math.round(
    conflicts.length * 8 + highRiskMissing * 3 + vagueCount * 1.5
  );
  const dollarsSaved = Math.round(hoursSaved * Math.max(25, hourlyRate));
  const caughtSignals = conflicts.length + highRiskMissing + vagueCount;

  return {
    hoursSaved,
    dollarsSaved,
    caughtSignals,
  };
}
