import {
  BriefField,
  ClientQuestionItem,
  DeliverableChecklistItem,
  ProjectType,
} from "@/lib/types";

export type QuestionTone = "friendly" | "formal";
export type ExportFormat = "markdown" | "plain";

export function formatBriefForCopy(
  projectType: ProjectType,
  readinessScore: number,
  fields: BriefField[],
  checklist: DeliverableChecklistItem[],
  format: ExportFormat
): string {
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

    return [
      `# Project Brief (${projectType})`,
      `**Brief Readiness Score:** ${readinessScore}%`,
      "",
      "## Verified Scope & Decisions",
      ...fieldLines,
      "",
      "## Deliverables Checklist",
      ...checklistLines,
    ].join("\n");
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

  return [
    `PROJECT BRIEF (${projectType.toUpperCase()}) — Readiness: ${readinessScore}%`,
    "==================================================",
    ...fieldLines,
    "",
    "DELIVERABLES CHECKLIST",
    "----------------------",
    ...checklistLines,
  ].join("\n");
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
