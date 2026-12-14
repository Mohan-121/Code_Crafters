import { z } from "zod";

export const ProjectTypeSchema = z.enum([
  "Marketing Site",
  "Web App",
  "UI Redesign",
  "E-Commerce",
  "General Web Project",
]);

export type ProjectType = z.infer<typeof ProjectTypeSchema>;

export const RiskLevelSchema = z.enum(["High", "Medium", "Low"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const BriefFieldKeySchema = z.enum([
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
]);

export type BriefFieldKey = z.infer<typeof BriefFieldKeySchema>;

/**
 * Raw extraction item produced by Pass 1 (LLM or Deterministic Parser)
 * before Pass 2 verbatim verification.
 */
export const RawEvidenceItemSchema = z.object({
  id: z.string(),
  category: z.string(),
  label: z.string(),
  quote: z.string(),
  fieldKey: BriefFieldKeySchema.optional(),
  reason: z.string().optional(),
});

export type RawEvidenceItem = z.infer<typeof RawEvidenceItemSchema>;

export const Pass1ExtractionSchema = z.object({
  projectType: ProjectTypeSchema,
  confirmed: z.array(RawEvidenceItemSchema),
  unclear: z.array(RawEvidenceItemSchema),
});

export type Pass1Extraction = z.infer<typeof Pass1ExtractionSchema>;

/**
 * Verbatim-verified item produced by Pass 2.
 * Every Confirmed and Unclear item is guaranteed to have exact character offsets
 * in the original pasted request.
 */
export interface VerifiedEvidenceItem {
  id: string;
  status: "confirmed" | "unclear";
  category: string;
  label: string;
  quote: string;
  startIndex: number;
  endIndex: number;
  fieldKey?: BriefFieldKey;
  reason?: string;
}

export interface VagueTermFlag {
  id: string;
  term: string;
  quote: string;
  startIndex: number;
  endIndex: number;
  category: "Aesthetic" | "Timeline" | "Complexity" | "Outcome" | "Scope";
  explanation: string;
  suggestedClarification: string;
}

export interface MissingDecisionItem {
  id: string;
  fieldKey: BriefFieldKey;
  title: string;
  risk: RiskLevel;
  whyItMatters: string;
  questionFriendly: string;
  questionFormal: string;
}

export interface BriefField {
  key: BriefFieldKey;
  label: string;
  value: string; // Confirmed value or "To be confirmed"
  status: "confirmed" | "unclear" | "missing";
  citations: string[];
  isEdited?: boolean;
}

export interface DeliverableChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  status: "confirmed" | "tbc";
  citation?: string;
}

export interface ClientQuestionItem {
  id: string;
  fieldKey: BriefFieldKey;
  risk: RiskLevel;
  topic: string;
  friendlyText: string;
  formalText: string;
  included: boolean;
}

export interface RejectedHallucination {
  label: string;
  attemptedQuote: string;
  reason: string;
}

// --- Stage 3 Improvement 2: Effort-Band Estimator & Scope-Guardrail Clauses ---
export type EffortBand = "Low" | "Standard" | "High";

export interface ComplexityDriver {
  id: string;
  label: string;
  citation: string;
  impact: "Low" | "Medium" | "High";
}

export interface EffortEstimateSummary {
  band: EffortBand;
  summary: string;
  drivers: ComplexityDriver[];
}

export interface ScopeGuardrailClause {
  id: string;
  title: string;
  triggerRisk: RiskLevel;
  reason: string;
  clauseText: string;
  included: boolean;
}

// --- Stage 3 Improvement 1: Multi-Turn Discovery Timeline & Diff Audit Trail ---
export type DiscoveryEventKind = "initial" | "reply_merged" | "manual_edit";

export interface FieldDiffEntry {
  key: BriefFieldKey;
  label: string;
  previousValue: string;
  newValue: string;
  previousStatus: BriefField["status"];
  newStatus: BriefField["status"];
  newCitations: string[];
}

export interface DiscoverySnapshot {
  id: string;
  version: number;
  timestamp: string;
  kind: DiscoveryEventKind;
  summary: string;
  replySnippet?: string;
  readinessScore: number;
  briefFields: BriefField[];
  diffs: FieldDiffEntry[];
}

export interface BriefAnalysisResult {
  sourceText: string;
  projectType: ProjectType;
  analysisMode: "deterministic" | "llm-verified";
  confirmed: VerifiedEvidenceItem[];
  unclear: VerifiedEvidenceItem[];
  vagueTerms: VagueTermFlag[];
  missing: MissingDecisionItem[];
  briefFields: BriefField[];
  checklist: DeliverableChecklistItem[];
  questions: ClientQuestionItem[];
  readinessScore: number;
  rejectedHallucinations: RejectedHallucination[];
  effortSummary: EffortEstimateSummary;
  guardrailClauses: ScopeGuardrailClause[];
  detectedLanguageHints: string[];
}
