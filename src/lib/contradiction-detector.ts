import { BriefAnalysisResult } from "./types";

export interface ScopeConflict {
  id: string;
  severity: "Critical" | "Warning";
  title: string;
  description: string;
  triggers: string[];
  pushbackScript: string;
}

export interface ArchitectureSuggestion {
  id: string;
  area: string;
  triggerEvidence: string;
  recommendation: string;
  rationale: string;
}

export function detectScopeContradictions(
  analysis: BriefAnalysisResult
): ScopeConflict[] {
  const conflicts: ScopeConflict[] = [];
  const lowerSource = analysis.sourceText.toLowerCase();

  const urgentMatch = lowerSource.match(
    /\b(tomorrow|today|asap|urgent|kal tak|jaldi|2 days|48 hours|this week|next monday)\b/i
  );
  const complexFeatureMatch = lowerSource.match(
    /\b(login|auth|payment|stripe|razorpay|checkout|booking|calendar|dashboard|inventory|saas|e-commerce|ecommerce)\b/i
  );

  if (
    urgentMatch &&
    (complexFeatureMatch ||
      analysis.projectType === "Web App" ||
      analysis.projectType === "E-Commerce" ||
      analysis.effortSummary.band === "High")
  ) {
    conflicts.push({
      id: "conflict-timeline-complexity",
      severity: "Critical",
      title: "Timeline vs. Functional Complexity Conflict",
      description: `Client requested an urgent turnaround ("${urgentMatch[0]}") alongside complex functionality (${
        complexFeatureMatch ? `"${complexFeatureMatch[0]}"` : analysis.projectType
      }).`,
      triggers: [
        urgentMatch[0],
        complexFeatureMatch ? complexFeatureMatch[0] : analysis.projectType,
      ],
      pushbackScript: `Thanks for sharing the goal! Delivering ${
        complexFeatureMatch ? complexFeatureMatch[0] : analysis.projectType
      } with proper testing typically takes more than "${urgentMatch[0]}". Would you like us to launch a Phase 1 MVP first and ship the full feature set in Phase 2?`,
    });
  }

  // Budget vs Scope mismatch
  const dollarMatch = lowerSource.match(/\$\s?(\d[\d,]*)/);
  const inrMatch = lowerSource.match(/(?:₹|rs\.?|inr)\s?(\d[\d,]*)/i);
  const dollarVal = dollarMatch
    ? Number(dollarMatch[1].replace(/,/g, ""))
    : null;
  const inrVal = inrMatch ? Number(inrMatch[1].replace(/,/g, "")) : null;

  const isLowBudget =
    (dollarVal !== null && dollarVal > 0 && dollarVal < 800) ||
    (inrVal !== null && inrVal > 0 && inrVal < 25000);

  if (
    isLowBudget &&
    (analysis.projectType === "Web App" ||
      analysis.projectType === "E-Commerce" ||
      analysis.effortSummary.band !== "Low")
  ) {
    const budgetStr = dollarMatch?.[0] ?? inrMatch?.[0] ?? "stated budget";
    conflicts.push({
      id: "conflict-budget-scope",
      severity: "Critical",
      title: "Budget vs. Scope Mismatch",
      description: `Stated budget (${budgetStr}) is likely below standard engineering effort for a ${analysis.projectType} (${analysis.effortSummary.band} effort).`,
      triggers: [budgetStr, analysis.projectType],
      pushbackScript: `Based on the features mentioned, a full ${analysis.projectType} typically exceeds ${budgetStr}. To fit your budget, we can either narrow Phase 1 to core pages/flows or use a template-first approach—which would you prefer?`,
    });
  }

  // Urgent launch vs missing asset ownership
  const assetField = analysis.briefFields.find(
    (f) => f.key === "contentOwnership"
  );
  const hostingField = analysis.briefFields.find(
    (f) => f.key === "domainAndHosting"
  );
  if (
    urgentMatch &&
    (assetField?.status === "missing" || hostingField?.status === "missing")
  ) {
    conflicts.push({
      id: "conflict-urgent-assets",
      severity: "Warning",
      title: "Imminent Launch with Unconfirmed Assets/Hosting",
      description: `Client wants a fast turnaround ("${urgentMatch[0]}") but copy/media ownership or domain/hosting access is still unconfirmed.`,
      triggers: [urgentMatch[0], "Unconfirmed Assets / Hosting"],
      pushbackScript: `To hit your "${urgentMatch[0]}" target, we'll need final copy, logo assets, and domain/hosting credentials upfront before kickoff. Can you confirm who will provide those?`,
    });
  }

  return conflicts;
}

export function recommendArchitectureOptions(
  analysis: BriefAnalysisResult
): ArchitectureSuggestion[] {
  const lower = analysis.sourceText.toLowerCase();
  const suggestions: ArchitectureSuggestion[] = [];

  const authMatch = lower.match(/\b(login|account|patient|auth|role|sign up)\b/);
  if (authMatch) {
    suggestions.push({
      id: "arch-auth",
      area: "Authentication & Access",
      triggerEvidence: authMatch[0],
      recommendation: "HTTP-only JWT session or NextAuth / Clerk",
      rationale:
        "Avoids rolling custom token storage while supporting role-based access.",
    });
  }

  const payMatch = lower.match(
    /\b(stripe|razorpay|payment|checkout|subscription|billing)\b/
  );
  if (payMatch) {
    suggestions.push({
      id: "arch-payments",
      area: "Payments & Billing",
      triggerEvidence: payMatch[0],
      recommendation: "Hosted Checkout + Webhook Verification",
      rationale:
        "Reduces PCI compliance scope and handles retries/receipts reliably.",
    });
  }

  const bookingMatch = lower.match(
    /\b(booking|calendar|appointment|schedule|slot)\b/
  );
  if (bookingMatch) {
    suggestions.push({
      id: "arch-booking",
      area: "Scheduling & Calendar",
      triggerEvidence: bookingMatch[0],
      recommendation: "Cal.com / Calendly embed or timezone-aware DB slots",
      rationale:
        "Clarify early whether two-way Google/EHR calendar sync is required.",
    });
  }

  const cmsMatch = lower.match(/\b(blog|cms|update ourselves|articles|products)\b/);
  if (cmsMatch) {
    suggestions.push({
      id: "arch-cms",
      area: "Content Management",
      triggerEvidence: cmsMatch[0],
      recommendation: "Headless CMS (Sanity / Contentful) or Admin CRUD",
      rationale:
        "Lets non-technical client teams edit copy and media safely post-launch.",
    });
  }

  return suggestions;
}
