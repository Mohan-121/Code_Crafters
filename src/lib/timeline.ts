import {
  BriefAnalysisResult,
  BriefField,
  DiscoveryEventKind,
  DiscoverySnapshot,
  FieldDiffEntry,
} from "@/lib/types";

function cloneFields(fields: BriefField[]): BriefField[] {
  return fields.map((f) => ({
    ...f,
    citations: [...f.citations],
  }));
}

export function computeFieldDiffs(
  previousFields: BriefField[],
  nextFields: BriefField[]
): FieldDiffEntry[] {
  const prevMap = new Map(previousFields.map((f) => [f.key, f]));
  const diffs: FieldDiffEntry[] = [];

  for (const next of nextFields) {
    const prev = prevMap.get(next.key);
    if (!prev) continue;

    const prevCitationsSet = new Set(prev.citations);
    const newCitations = next.citations.filter((c) => !prevCitationsSet.has(c));

    if (
      prev.value !== next.value ||
      prev.status !== next.status ||
      newCitations.length > 0
    ) {
      diffs.push({
        key: next.key,
        label: next.label,
        previousValue: prev.value,
        newValue: next.value,
        previousStatus: prev.status,
        newStatus: next.status,
        newCitations,
      });
    }
  }

  return diffs;
}

export function createInitialSnapshot(
  analysis: BriefAnalysisResult,
  timestamp = new Date().toISOString()
): DiscoverySnapshot {
  return {
    id: `snap-v1-${Date.now()}`,
    version: 1,
    timestamp,
    kind: "initial",
    summary: `Initial triage (${analysis.projectType}) — ${analysis.confirmed.length} confirmed, ${analysis.missing.length} missing`,
    readinessScore: analysis.readinessScore,
    briefFields: cloneFields(analysis.briefFields),
    diffs: [],
  };
}

export function appendDiscoverySnapshot(
  timeline: DiscoverySnapshot[],
  kind: DiscoveryEventKind,
  summary: string,
  nextAnalysis: BriefAnalysisResult,
  replySnippet?: string,
  timestamp = new Date().toISOString()
): DiscoverySnapshot[] {
  const prev = timeline[timeline.length - 1];
  const version = prev ? prev.version + 1 : 1;
  const diffs = prev
    ? computeFieldDiffs(prev.briefFields, nextAnalysis.briefFields)
    : [];

  const nextSnapshot: DiscoverySnapshot = {
    id: `snap-v${version}-${Date.now()}`,
    version,
    timestamp,
    kind,
    summary,
    replySnippet,
    readinessScore: nextAnalysis.readinessScore,
    briefFields: cloneFields(nextAnalysis.briefFields),
    diffs,
  };

  return [...timeline, nextSnapshot];
}
