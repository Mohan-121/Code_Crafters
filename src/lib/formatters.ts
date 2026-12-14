import {
  BriefField,
  ClientQuestionItem,
  DeliverableChecklistItem,
  EffortEstimateSummary,
  ProjectType,
  ScopeGuardrailClause,
} from "@/lib/types";

export type QuestionTone = "friendly" | "formal";
export type ExportFormat = "markdown" | "plain";

export function formatBriefForCopy(
  projectType: ProjectType,
  readinessScore: number,
  fields: BriefField[],
  checklist: DeliverableChecklistItem[],
  format: ExportFormat,
  effortSummary?: EffortEstimateSummary,
  guardrailClauses?: ScopeGuardrailClause[]
): string {
  const activeClauses = (guardrailClauses ?? []).filter((c) => c.included);

  if (format === "markdown") {
    const fieldLines = fields.map((f) => {
      const citationNote =
        f.citations.length > 0
          ? ` _(Source: ${f.citations.map((q) => `"${q}"`).join(", ")})_`
          : "";
      return `- **${f.label}:** ${f.value}${citationNote}`;
    });

    const checklistLines = checklist.map(
      (c) =>
        `- [${c.checked ? "x" : " "}] ${c.text}${
          c.citation ? ` _("${c.citation}")_` : ""
        }`
    );

    const sections = [
      `# Project Brief (${projectType})`,
      `**Brief Readiness Score:** ${readinessScore}%${
        effortSummary ? ` | **Estimated Effort Band:** ${effortSummary.band}` : ""
      }`,
      "",
      "## Verified Scope & Decisions",
      ...fieldLines,
      "",
      "## Deliverables Checklist",
      ...checklistLines,
    ];

    if (activeClauses.length > 0) {
      sections.push(
        "",
        "## Scope Guardrail Clauses",
        ...activeClauses.map((c) => `- **${c.title}:** ${c.clauseText}`)
      );
    }

    return sections.join("\n");
  }

  // Plain Text
  const fieldLines = fields.map((f) => {
    const citationNote =
      f.citations.length > 0
        ? ` [Source: ${f.citations.map((q) => `"${q}"`).join(", ")}]`
        : "";
    return `* ${f.label}: ${f.value}${citationNote}`;
  });

  const checklistLines = checklist.map(
    (c) => `[${c.checked ? "x" : " "}] ${c.text}`
  );

  const sections = [
    `PROJECT BRIEF (${projectType.toUpperCase()}) — Readiness: ${readinessScore}%${
      effortSummary ? ` | Effort Band: ${effortSummary.band}` : ""
    }`,
    "==================================================",
    ...fieldLines,
    "",
    "DELIVERABLES CHECKLIST",
    "----------------------",
    ...checklistLines,
  ];

  if (activeClauses.length > 0) {
    sections.push(
      "",
      "SCOPE GUARDRAIL CLAUSES",
      "-----------------------",
      ...activeClauses.map((c, idx) => `${idx + 1}. ${c.title}: ${c.clauseText}`)
    );
  }

  return sections.join("\n");
}

export function formatQuestionsForCopy(
  questions: ClientQuestionItem[],
  tone: QuestionTone,
  format: ExportFormat
): string {
  const active = questions.filter((q) => q.included);
  if (active.length === 0) return "";

  const intro =
    tone === "friendly"
      ? "Thanks for reaching out! To make sure I give you an accurate quote and timeline with no surprises, could you quickly clarify a few details?"
      : "Thank you for sharing your project details. Before finalizing the scope, timeline, and estimate, could you please confirm the following points?";

  const outro =
    tone === "friendly"
      ? "Once you share these, I can send over a clear plan and next steps!"
      : "Once these items are confirmed, I will prepare a formal scope and timeline for your review.";

  if (format === "markdown") {
    const list = active.map((q, idx) => {
      const text = tone === "friendly" ? q.friendlyText : q.formalText;
      return `${idx + 1}. **[${q.risk} Risk — ${q.topic}]** ${text}`;
    });
    return [intro, "", ...list, "", outro].join("\n");
  }

  // Plain Text (ideal for WhatsApp / Slack / Email)
  const list = active.map((q, idx) => {
    const text = tone === "friendly" ? q.friendlyText : q.formalText;
    return `${idx + 1}. ${text}`;
  });
  return [intro, "", ...list, "", outro].join("\n");
}
