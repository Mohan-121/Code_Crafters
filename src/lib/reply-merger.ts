import { buildBriefAnalysis, calculateReadinessScore } from "@/lib/brief-engine";
import {
  computeEffortSummary,
  generateGuardrailClauses,
} from "@/lib/effort-guardrails";
import { BriefAnalysisResult, BriefFieldKey } from "@/lib/types";

export interface ReplyMergeSummary {
  updatedResult: BriefAnalysisResult;
  resolvedFields: BriefFieldKey[];
  newCitationsCount: number;
}

/**
 * Merges a client's follow-up reply into an existing BriefAnalysisResult.
 * Every newly resolved field is backed by a verbatim quote from the client reply,
 * and the Brief Readiness Score, Effort Summary, and Guardrail Clauses update dynamically.
 */
export function mergeClientReply(
  current: BriefAnalysisResult,
  clientReplyText: string
): ReplyMergeSummary {
  const replyTrimmed = clientReplyText.trim();
  if (!replyTrimmed) {
    return {
      updatedResult: current,
      resolvedFields: [],
      newCitationsCount: 0,
    };
  }

  const replyAnalysis = buildBriefAnalysis(replyTrimmed);

  const resolvedFields: BriefFieldKey[] = [];
  let newCitationsCount = 0;

  const replyConfirmedByField = new Map<BriefFieldKey, string[]>();
  const replyQuotesByField = new Map<BriefFieldKey, string[]>();

  for (const item of replyAnalysis.confirmed) {
    if (!item.fieldKey) continue;
    const labels = replyConfirmedByField.get(item.fieldKey) ?? [];
    labels.push(item.label.replace(/^[^:]+:\s*/i, ""));
    replyConfirmedByField.set(item.fieldKey, labels);

    const quotes = replyQuotesByField.get(item.fieldKey) ?? [];
    quotes.push(item.quote);
    replyQuotesByField.set(item.fieldKey, quotes);
    newCitationsCount++;
  }

  const updatedFields = current.briefFields.map((field) => {
    const newLabels = replyConfirmedByField.get(field.key);
    const newQuotes = replyQuotesByField.get(field.key);
    if (!newLabels || newLabels.length === 0) {
      return field;
    }

    resolvedFields.push(field.key);
    const mergedValue =
      field.status === "confirmed"
        ? `${field.value}; ${newLabels.join("; ")}`
        : newLabels.join("; ");

    return {
      ...field,
      value: mergedValue,
      status: "confirmed" as const,
      citations: [...field.citations, ...(newQuotes ?? [])],
    };
  });

  const resolvedSet = new Set(resolvedFields);
  const updatedMissing = current.missing.filter(
    (m) => !resolvedSet.has(m.fieldKey)
  );
  const updatedQuestions = current.questions.filter(
    (q) => !resolvedSet.has(q.fieldKey)
  );

  const updatedChecklist = current.checklist.map((item) => {
    for (const fieldKey of resolvedFields) {
      if (item.id === `chk-tbc-${fieldKey}`) {
        const matchedLabels = replyConfirmedByField.get(fieldKey) ?? [];
        const matchedQuotes = replyQuotesByField.get(fieldKey) ?? [];
        return {
          ...item,
          text:
            matchedLabels.join("; ") ||
            item.text.replace(" — To be confirmed", ""),
          checked: true,
          status: "confirmed" as const,
          citation: matchedQuotes[0],
        };
      }
    }
    return item;
  });

  const updatedConfirmed = [...current.confirmed, ...replyAnalysis.confirmed];
  const updatedScore = calculateReadinessScore(
    updatedFields,
    current.projectType
  );
  const updatedEffort = computeEffortSummary(
    current.projectType,
    updatedConfirmed
  );
  const updatedGuardrails = generateGuardrailClauses(
    updatedMissing,
    updatedFields,
    current.projectType
  );

  return {
    updatedResult: {
      ...current,
      confirmed: updatedConfirmed,
      briefFields: updatedFields,
      missing: updatedMissing,
      questions: updatedQuestions,
      checklist: updatedChecklist,
      readinessScore: updatedScore,
      effortSummary: updatedEffort,
      guardrailClauses: updatedGuardrails,
    },
    resolvedFields,
    newCitationsCount,
  };
}
