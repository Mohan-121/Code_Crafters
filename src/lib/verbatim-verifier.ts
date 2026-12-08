import { AMBIGUITY_LEXICON } from "@/data/ambiguity-lexicon";
import {
  Pass1Extraction,
  RawEvidenceItem,
  RejectedHallucination,
  VagueTermFlag,
  VerifiedEvidenceItem,
} from "@/lib/types";

interface VerbatimMatch {
  exactQuote: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Finds the exact verbatim substring in sourceText.
 * First attempts exact case-sensitive match; if not found, tries case-insensitive
 * match and returns the exact original casing from sourceText.
 * Returns null if the quote does not exist verbatim in sourceText.
 */
export function findVerbatimMatch(
  sourceText: string,
  candidateQuote: string,
  usedRanges: Array<{ start: number; end: number }> = []
): VerbatimMatch | null {
  const trimmed = candidateQuote.trim();
  if (!trimmed || !sourceText) return null;

  // Helper to find an occurrence that doesn't completely duplicate an already-used identical range
  const findAllIndices = (haystack: string, needle: string): number[] => {
    const indices: number[] = [];
    let pos = 0;
    while (pos < haystack.length) {
      const idx = haystack.indexOf(needle, pos);
      if (idx === -1) break;
      indices.push(idx);
      pos = idx + 1;
    }
    return indices;
  };

  let indices = findAllIndices(sourceText, trimmed);
  if (indices.length === 0) {
    const lowerSource = sourceText.toLowerCase();
    const lowerNeedle = trimmed.toLowerCase();
    indices = findAllIndices(lowerSource, lowerNeedle);
  }

  if (indices.length === 0) {
    return null;
  }

  // Prefer an index not already used by an identical span
  for (const idx of indices) {
    const end = idx + trimmed.length;
    const isExactSameSpan = usedRanges.some(
      (r) => r.start === idx && r.end === end
    );
    if (!isExactSameSpan) {
      return {
        exactQuote: sourceText.slice(idx, end),
        startIndex: idx,
        endIndex: end,
      };
    }
  }

  // Fallback to first match if all occurrences are already referenced
  const firstIdx = indices[0];
  return {
    exactQuote: sourceText.slice(firstIdx, firstIdx + trimmed.length),
    startIndex: firstIdx,
    endIndex: firstIdx + trimmed.length,
  };
}

/**
 * Pass 2: Deterministic Verbatim-Quote Verifier.
 * Guarantees 0% hallucinated requirements by rejecting any Pass 1 item
 * whose quote cannot be located verbatim in sourceText.
 */
export function verifyExtractionVerbatim(
  sourceText: string,
  extraction: Pass1Extraction
): {
  confirmed: VerifiedEvidenceItem[];
  unclear: VerifiedEvidenceItem[];
  rejectedHallucinations: RejectedHallucination[];
} {
  const confirmed: VerifiedEvidenceItem[] = [];
  const unclear: VerifiedEvidenceItem[] = [];
  const rejectedHallucinations: RejectedHallucination[] = [];
  const usedRanges: Array<{ start: number; end: number }> = [];

  const verifyList = (
    items: RawEvidenceItem[],
    status: "confirmed" | "unclear",
    target: VerifiedEvidenceItem[]
  ) => {
    for (const item of items) {
      const match = findVerbatimMatch(sourceText, item.quote, usedRanges);
      if (!match) {
        rejectedHallucinations.push({
          label: item.label,
          attemptedQuote: item.quote,
          reason:
            "Rejected by deterministic verifier: quote does not exist verbatim in the pasted request.",
        });
        continue;
      }

      usedRanges.push({ start: match.startIndex, end: match.endIndex });
      target.push({
        id: item.id,
        status,
        category: item.category,
        label: item.label,
        quote: match.exactQuote,
        startIndex: match.startIndex,
        endIndex: match.endIndex,
        fieldKey: item.fieldKey,
        reason: item.reason,
      });
    }
  };

  verifyList(extraction.confirmed, "confirmed", confirmed);
  verifyList(extraction.unclear, "unclear", unclear);

  return { confirmed, unclear, rejectedHallucinations };
}

/**
 * Scans sourceText against the curated Ambiguity Lexicon to flag vague terms
 * with exact character offsets.
 */
export function detectVagueTerms(sourceText: string): VagueTermFlag[] {
  const flags: VagueTermFlag[] = [];
  let counter = 1;

  for (const entry of AMBIGUITY_LEXICON) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(sourceText)) !== null) {
      const quote = match[0];
      const startIndex = match.index;
      const endIndex = startIndex + quote.length;

      // Avoid duplicate flags on the exact same span
      const alreadyFlagged = flags.some(
        (f) => f.startIndex === startIndex && f.endIndex === endIndex
      );
      if (!alreadyFlagged) {
        flags.push({
          id: `vague-${counter++}`,
          term: entry.term,
          quote,
          startIndex,
          endIndex,
          category: entry.category,
          explanation: entry.explanation,
          suggestedClarification: entry.suggestedClarification,
        });
      }
    }
  }

  return flags.sort((a, b) => a.startIndex - b.startIndex);
}
