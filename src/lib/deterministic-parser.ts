import { Pass1Extraction, ProjectType, RawEvidenceItem } from "@/lib/types";

function detectProjectType(text: string): ProjectType {
  const lower = text.toLowerCase();
  if (/\b(redesign|revamp|refresh|overhaul|update our)\b/.test(lower)) {
    return "UI Redesign";
  }
  if (
    /\b(web\s*app|saas|dashboard|portal|platform|login|authentication|booking\s*app|patient\s*portal|crm)\b/.test(
      lower
    )
  ) {
    return "Web App";
  }
  if (/\b(e-?commerce|online\s*store|shop|checkout|cart|products)\b/.test(lower)) {
    return "E-Commerce";
  }
  if (
    /\b(website|landing\s*page|portfolio|marketing\s*site|brochure\s*site|bakery|clinic|restaurant|dukaan)\b/.test(
      lower
    )
  ) {
    return "Marketing Site";
  }
  return "General Web Project";
}

export function detectLanguageHints(sourceText: string): string[] {
  const hints = ["English"];
  const hinglishOrInformal =
    /\b(?:jaldi|fatafat|kal\s+tak|parso\s+tak|achha|accha|mast|sundar|badhiya|sasta|kam\s+budget|ke\s+liye|banwana|banani|chahiye|dukaan|tmrw|by\s+eo[dw])\b/i;
  if (hinglishOrInformal.test(sourceText)) {
    hints.push("Hinglish / Informal Chat");
  }
  return hints;
}

/**
 * Zero-config deterministic Pass 1 extractor.
 * Extracts only what is explicitly present in the pasted text using exact substrings.
 */
export function runDeterministicPass1(sourceText: string): Pass1Extraction {
  const confirmed: RawEvidenceItem[] = [];
  const unclear: RawEvidenceItem[] = [];
  let cId = 1;
  let uId = 1;

  const addConfirmed = (
    category: string,
    label: string,
    quote: string | undefined,
    fieldKey?: RawEvidenceItem["fieldKey"]
  ) => {
    if (!quote || !quote.trim()) return;
    // Prevent duplicate label+quote
    if (confirmed.some((c) => c.label === label && c.quote === quote)) return;
    confirmed.push({
      id: `conf-${cId++}`,
      category,
      label,
      quote,
      fieldKey,
    });
  };

  const addUnclear = (
    category: string,
    label: string,
    quote: string | undefined,
    reason: string,
    fieldKey?: RawEvidenceItem["fieldKey"]
  ) => {
    if (!quote || !quote.trim()) return;
    if (unclear.some((u) => u.label === label && u.quote === quote)) return;
    unclear.push({
      id: `unc-${uId++}`,
      category,
      label,
      quote,
      reason,
      fieldKey,
    });
  };

  const projectType = detectProjectType(sourceText);

  // 1. Deliverables & Scope
  const deliverablePatterns: Array<{ regex: RegExp; label: string }> = [
    { regex: /\blanding\s+page\b/i, label: "Deliverable: Landing page" },
    { regex: /\bbooking\s+web\s*app\b/i, label: "Deliverable: Booking web app" },
    { regex: /\bweb\s*app(?:lication)?\b/i, label: "Deliverable: Web application" },
    { regex: /\be-?commerce\s+(?:site|store|website)\b/i, label: "Deliverable: E-commerce store" },
    { regex: /\bportfolio\s+site\b/i, label: "Deliverable: Portfolio site" },
    { regex: /\bwebsite\b/i, label: "Deliverable: Website" },
    { regex: /\bmobile\s+app\b/i, label: "Deliverable: Mobile app" },
  ];

  for (const dp of deliverablePatterns) {
    const m = sourceText.match(dp.regex);
    if (m) {
      addConfirmed("Deliverable", dp.label, m[0], "deliverable");
      break;
    }
  }

  // Redesign scope
  const redesignMatch = sourceText.match(
    /\bredesign(?:\s+our|\s+the|\s+my)?\s+[a-z0-9\s-]{2,30}?(?:site|website|app|portfolio)/i
  );
  if (redesignMatch) {
    addConfirmed("Scope", "Scope: Redesign existing site", redesignMatch[0], "scopeAndPages");
  }

  // Explicit page count (e.g., "5 pages", "3-page site")
  const pageCountMatch = sourceText.match(/\b(\d+)\s*[- ]?(?:pages?|screens?)\b/i);
  if (pageCountMatch) {
    addConfirmed(
      "Scope",
      `Scope: ${pageCountMatch[0]}`,
      pageCountMatch[0],
      "scopeAndPages"
    );
  }

  // 2. Target Domain / Business (English + Hinglish "ke liye")
  const domainPatterns = [
    /\bfor\s+(?:my|our|a|an)\s+([a-z0-9\s&-]{2,35}?)(?=\s+(?:with|by|and|that|so|in|asap|quickly)|[.,!?;]|$)/i,
    /\b(?:meri|hamari|hamare|apni|mere)\s+([a-z0-9\s&-]{2,30}?)\s+ke\s+liye\b/i,
  ];
  for (const dp of domainPatterns) {
    const m = sourceText.match(dp);
    if (m && m[1]) {
      const cleaned = m[0].trim();
      addConfirmed("Domain", `Domain: ${m[1].trim()}`, cleaned, "targetDomain");
    }
  }

  // 3. Explicit Features
  const featurePatterns: Array<{ regex: RegExp; label: string }> = [
    { regex: /\bcontact\s+form\b/i, label: "Feature: Contact form" },
    { regex: /\bwhatsapp\s+(?:button|chat|order|integration|link)\b/i, label: "Feature: WhatsApp integration" },
    { regex: /\bpatient\s+login\b/i, label: "Feature: Patient login" },
    { regex: /\b(?:user\s+)?login\b/i, label: "Feature: User login" },
    { regex: /\bappointment\s+calendar\b/i, label: "Feature: Appointment calendar" },
    { regex: /\bbooking\s+(?:system|calendar|flow)\b/i, label: "Feature: Booking system" },
    { regex: /\bpayment\s+(?:integration|gateway|checkout)\b/i, label: "Feature: Payment integration" },
    { regex: /\bblog\b/i, label: "Feature: Blog" },
    { regex: /\bmenu\b/i, label: "Feature: Menu" },
    { regex: /\bgallery\b/i, label: "Feature: Gallery" },
    { regex: /\badmin\s+(?:panel|dashboard)\b/i, label: "Feature: Admin dashboard" },
  ];

  for (const fp of featurePatterns) {
    const m = sourceText.match(fp.regex);
    if (m) {
      addConfirmed("Feature", fp.label, m[0], "coreFeatures");
    }
  }

  // 4. Content & Brand Assets Ownership
  const assetPatterns: Array<{ regex: RegExp; label: string }> = [
    {
      regex: /\b(?:we'?ll|we\s+will|i'?ll|i\s+will)\s+(?:send|provide|share)\s+(?:the\s+)?(?:logo|copy|text|photos|images|content)\b/i,
      label: "Client provides assets",
    },
    {
      regex: /\b(?:we|i)\s+have\s+(?:our|my)\s+(?:brand\s+colors|logo|copy|photos|content)(?:\s+ready)?\b/i,
      label: "Client has brand assets ready",
    },
  ];
  for (const ap of assetPatterns) {
    const m = sourceText.match(ap.regex);
    if (m) {
      addConfirmed("Assets", ap.label, m[0], "contentOwnership");
    }
  }

  // 5. Explicit Budget (supports $, €, £, ₹, USD/EUR/INR, rs/rupees, and 15k)
  const budgetMatch = sourceText.match(
    /(?:[$€£₹]\s?\d[\d,]*(?:\s*-\s*[$€£₹]?\s?\d[\d,]*)?|\b\d[\d,]*\s*(?:usd|eur|inr|rs\.?|rupees)\b|\b\d+k\s*(?:budget|rs\.?|rupees|inr|usd)?\b)/i
  );
  if (budgetMatch) {
    addConfirmed("Budget", `Budget: ${budgetMatch[0]}`, budgetMatch[0], "budget");
  }

  // 6. Explicit Revision Rounds
  const revisionMatch = sourceText.match(/\b\d+\s+(?:rounds?\s+of\s+)?revisions?\b/i);
  if (revisionMatch) {
    addConfirmed("Process", `Revisions: ${revisionMatch[0]}`, revisionMatch[0], "revisionRounds");
  }

  // 7. Explicit Hosting / Domain
  const hostingMatch = sourceText.match(
    /\b(?:hosted\s+on\s+[a-z0-9.-]+|already\s+have\s+(?:a\s+)?domain|need\s+hosting)\b/i
  );
  if (hostingMatch) {
    addConfirmed("Infrastructure", `Hosting/Domain: ${hostingMatch[0]}`, hostingMatch[0], "domainAndHosting");
  }

  // 8. Timeline: Confirmed vs Unclear
  const concreteDateMatch = sourceText.match(
    /\b(?:by\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/i
  );
  const relativeDateMatch = sourceText.match(
    /\b(?:by\s+)?(?:next|this)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month)\b|\b(?:kal|parso)\s+tak\b|\btmrw\b|\bby\s+eo[dw]\b/i
  );

  if (concreteDateMatch) {
    addConfirmed("Timeline", `Deadline: ${concreteDateMatch[0]}`, concreteDateMatch[0], "timeline");
  } else if (relativeDateMatch) {
    addUnclear(
      "Timeline",
      `Relative deadline: ${relativeDateMatch[0]}`,
      relativeDateMatch[0],
      "Relative date without an exact calendar date or timezone/cutoff time.",
      "timeline"
    );
  }

  // 9. Vague / Unclear terms that need clarification (English + Hinglish)
  const unclearLexiconChecks: Array<{
    regex: RegExp;
    label: string;
    reason: string;
    fieldKey?: RawEvidenceItem["fieldKey"];
  }> = [
    {
      regex: /\bmodern\b/i,
      label: "Subjective style: 'modern'",
      reason: "Visual style is subjective; needs 2–3 reference links or brand guidelines.",
      fieldKey: "definitionOfDone",
    },
    {
      regex: /\bclean\b/i,
      label: "Subjective aesthetic: 'clean'",
      reason: "'Clean' can mean minimal layout, fewer sections, or specific typography.",
      fieldKey: "definitionOfDone",
    },
    {
      regex: /\b(?:accha|achha|badhiya)\s+sa\b|\bmast\b|\bsundar\b/i,
      label: "Subjective Hinglish style",
      reason: "Conversational aesthetic terms need 2–3 visual reference links.",
      fieldKey: "definitionOfDone",
    },
    {
      regex: /\bsimple\s+sa\b/i,
      label: "Ambiguous Hinglish complexity: 'simple sa'",
      reason: "'Simple sa' leaves exact page count and interactive features undefined.",
      fieldKey: "scopeAndPages",
    },
    {
      regex: /\bsimple\b/i,
      label: "Ambiguous complexity: 'simple'",
      reason: "'Simple' does not specify page count, responsive breakpoints, or CMS needs.",
      fieldKey: "scopeAndPages",
    },
    {
      regex: /\bquickly\b/i,
      label: "Vague timeline: 'quickly'",
      reason: "No concrete launch date or review turnaround time is stated.",
      fieldKey: "timeline",
    },
    {
      regex: /\basap\b/i,
      label: "Vague timeline: 'ASAP'",
      reason: "'ASAP' lacks a target calendar date or milestone schedule.",
      fieldKey: "timeline",
    },
    {
      regex: /\burgently\b/i,
      label: "Vague timeline: 'urgently'",
      reason: "'Urgently' lacks a concrete launch date and milestone buffer.",
      fieldKey: "timeline",
    },
    {
      regex: /\bsoon\b/i,
      label: "Vague timeline: 'soon'",
      reason: "'Soon' is ambiguous and can range from days to weeks.",
      fieldKey: "timeline",
    },
    {
      regex: /\b(?:thoda\s+)?jaldi\b|\bfatafat\b/i,
      label: "Vague Hinglish timeline: 'jaldi / fatafat'",
      reason: "Conversational urgency without a concrete target launch date.",
      fieldKey: "timeline",
    },
    {
      regex: /\bconverts?\s+better\b/i,
      label: "Unmeasured goal: 'converts better'",
      reason: "No target conversion action (bookings, form leads, signups) or metric is defined.",
      fieldKey: "definitionOfDone",
    },
    {
      regex: /\buser[- ]friendly\b/i,
      label: "Broad UX goal: 'user-friendly'",
      reason: "Needs clarity on target user flows, mobile support, and accessibility.",
      fieldKey: "definitionOfDone",
    },
  ];

  for (const check of unclearLexiconChecks) {
    const m = sourceText.match(check.regex);
    if (m) {
      addUnclear("Ambiguity", check.label, m[0], check.reason, check.fieldKey);
    }
  }

  return {
    projectType,
    confirmed,
    unclear,
  };
}
