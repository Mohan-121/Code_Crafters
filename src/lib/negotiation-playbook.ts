import { detectScopeContradictions } from "./contradiction-detector";
import { BriefAnalysisResult } from "./types";

export interface ObjectionPlaybookItem {
  id: string;
  likelyObjection: string;
  trigger: string;
  phasedMvpReply: string;
  firmBoundaryReply: string;
  valueUpsellReply: string;
}

export function generateNegotiationPlaybook(
  analysis: BriefAnalysisResult
): ObjectionPlaybookItem[] {
  const conflicts = detectScopeContradictions(analysis);
  const items: ObjectionPlaybookItem[] = [];

  if (conflicts.some((c) => c.id === "conflict-timeline-complexity")) {
    items.push({
      id: "obj-rush-timeline",
      likelyObjection:
        "Can't we just launch everything this week and polish it later?",
      trigger: "Urgent Timeline vs. Complexity",
      phasedMvpReply:
        "We can hit your target date with a focused Phase 1 MVP (landing + lead capture) and ship the full integrations in Phase 2 right after.",
      firmBoundaryReply:
        "Skipping QA on auth/payments creates security and downtime risks. To protect your launch, we require a realistic build window for core flows.",
      valueUpsellReply:
        "We can assign an expedited sprint team to compress the schedule while keeping full automated testing—here is the rush-sprint option.",
    });
  }

  if (conflicts.some((c) => c.id === "conflict-budget-scope")) {
    items.push({
      id: "obj-budget-squeeze",
      likelyObjection:
        "Other freelancers said they can build this for much less—why is it higher?",
      trigger: "Budget vs. Scope Mismatch",
      phasedMvpReply:
        "To fit your target budget cleanly, let's prioritize the 2 highest-ROI features for v1 and defer secondary modules to v1.1.",
      firmBoundaryReply:
        "Low quotes usually omit responsive QA, hosting setup, and revision rounds—which become surprise add-on fees later. Our quote is transparent and fixed.",
      valueUpsellReply:
        "Investing upfront in clean architecture and conversion-focused UX avoids a costly rebuild in 6 months.",
    });
  }

  if (analysis.vagueTerms.length > 0) {
    const sampleTerm = analysis.vagueTerms[0].term;
    items.push({
      id: "obj-vague-revisions",
      likelyObjection: `When we said "${sampleTerm}", we expected unlimited tweaks until it feels right.`,
      trigger: `Ambiguous Term: "${sampleTerm}"`,
      phasedMvpReply:
        "We'll align on 2–3 reference sites before designing so we nail the look on the very first draft.",
      firmBoundaryReply:
        "Our proposal includes 2 structured revision rounds per milestone; additional aesthetic explorations are billed at our standard hourly rate.",
      valueUpsellReply:
        "If you'd like open-ended creative exploration, we can add a dedicated Brand & UI Discovery Sprint before development.",
    });
  }

  if (items.length === 0) {
    items.push({
      id: "obj-scope-creep",
      likelyObjection:
        "While you're in there, can you also add a quick extra page or integration?",
      trigger: "Standard Scope Protection",
      phasedMvpReply:
        "Great idea—let's log that for Phase 2 so we don't delay your current launch date.",
      firmBoundaryReply:
        "Happy to add it! Any additions outside the signed checklist are scoped as a quick change-order with clear hours and cost.",
      valueUpsellReply:
        "We can bundle that enhancement with post-launch analytics optimization as a small add-on package.",
    });
  }

  return items;
}
