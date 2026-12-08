import { buildBriefAnalysis, calculateReadinessScore } from "@/lib/brief-engine";
import { BriefAnalysisResult, BriefFieldKey } from "@/lib/types";

export interface ReplyMergeSummary {
  updatedResult: BriefAnalysisResult;
  resolvedFields: BriefFieldKey[];
  newCitationsCount: number;
}

/**
 * Merges a client's follow-up reply into an existing BriefAnalysisResult.
 * Every newly resolved field is backed by a verbatim quote from the client reply,
 * and the Brief Readiness Score is dynamically recalculated.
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

  // Analyze the follow-up reply using the same zero-hallucination two-pass pipeline
  const replyAnalysis = buildBriefAnalysis(replyTrimmed);

  const resolvedFields: BriefFieldKey[] = [];
  let newCitationsCount = 0;

  // Map confirmed items from the reply by fieldKey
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

  // Update briefFields where the reply provided confirmed evidence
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

  // Remove resolved items from missing & questions
  const resolvedSet = new Set(resolvedFields);
  const updatedMissing = current.missing.filter(
    (m) => !resolvedSet.has(m.fieldKey)
  );
  const updatedQuestions = current.questions.filter(
    (q) => !resolvedSet.has(q.fieldKey)
  );

  // Update checklist TBC items that are now resolved
  const updatedChecklist = current.checklist.map((item) => {
    for (const fieldKey of resolvedFields) {
      if (item.id === `chk-tbc-${fieldKey}`) {
        const matchedLabels = replyConfirmedByField.get(fieldKey) ?? [];
        const matchedQuotes = replyQuotesByField.get(fieldKey) ?? [];
        return {
          ...item,
          text: matchedLabels.join("; ") || item.text.replace(" — To be confirmed", ""),
          checked: true,
          status: "confirmed" as const,
          citation: matchedQuotes[0],
        };
      }
    }
    return item;
  });

  const updatedScore = calculateReadinessScore(updatedFields, current.projectType);

  return {
    updatedResult: {
      ...current,
      confirmed: [...current.confirmed, ...replyAnalysis.confirmed],
      briefFields: updatedFields,
      missing: updatedMissing,
      questions: updatedQuestions,
      checklist: updatedChecklist,
      readinessScore: updatedScore,
    },
    resolvedFields,
    newCitationsCount,
  };
}
