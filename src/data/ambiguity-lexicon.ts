import { VagueTermFlag } from "@/lib/types";

export interface LexiconEntry {
  pattern: RegExp;
  term: string;
  category: VagueTermFlag["category"];
  explanation: string;
  suggestedClarification: string;
}

export const AMBIGUITY_LEXICON: LexiconEntry[] = [
  {
    pattern: /\bmodern\b/gi,
    term: "modern",
    category: "Aesthetic",
    explanation:
      '"Modern" is subjective—clients may expect animations, dark mode, minimal typography, or 3D elements.',
    suggestedClarification:
      "Could you share 2–3 reference websites whose visual style you like?",
  },
  {
    pattern: /\bclean\b/gi,
    term: "clean",
    category: "Aesthetic",
    explanation:
      '"Clean" can mean minimalist whitespace, fewer features, or a specific brand layout.',
    suggestedClarification:
      "What does a 'clean' look mean for your brand—minimalist layout, fewer sections, or specific reference sites?",
  },
  {
    pattern: /\bsleek\b/gi,
    term: "sleek",
    category: "Aesthetic",
    explanation:
      '"Sleek" implies polished visual design or micro-interactions that affect design effort.',
    suggestedClarification:
      "Do you have visual references or brand guidelines for the 'sleek' look you're aiming for?",
  },
  {
    pattern: /\bsimple\b/gi,
    term: "simple",
    category: "Complexity",
    explanation:
      'Clients often say "simple" when they still expect responsive layouts, CMS, forms, or custom animations.',
    suggestedClarification:
      "Just to align on scope, which exact pages and interactions do you expect in this 'simple' build?",
  },
  {
    pattern: /\bbasic\b/gi,
    term: "basic",
    category: "Complexity",
    explanation:
      '"Basic" hides assumptions about login, admin panels, or integrations.',
    suggestedClarification:
      "Could you list the must-have features included in the 'basic' version?",
  },
  {
    pattern: /\bquickly\b/gi,
    term: "quickly",
    category: "Timeline",
    explanation:
      '"Quickly" does not define a launch date or review turnaround time.',
    suggestedClarification:
      "What specific target launch date are you aiming for?",
  },
  {
    pattern: /\bfast\b/gi,
    term: "fast",
    category: "Timeline",
    explanation:
      '"Fast" may refer to delivery speed or site performance/Core Web Vitals.',
    suggestedClarification:
      "When you say 'fast', are you referring to the delivery timeline, page load speed, or both?",
  },
  {
    pattern: /\basap\b/gi,
    term: "ASAP",
    category: "Timeline",
    explanation:
      '"ASAP" creates unspoken urgency without an agreed milestone calendar.',
    suggestedClarification:
      "Is there a fixed event or hard deadline driving the ASAP timeline?",
  },
  {
    pattern: /\bsoon\b/gi,
    term: "soon",
    category: "Timeline",
    explanation: '"Soon" can mean 3 days to one person and 3 weeks to another.',
    suggestedClarification:
      "What calendar date would you like to have the first draft and final launch ready?",
  },
  {
    pattern: /\bconverts?\s+better\b/gi,
    term: "converts better",
    category: "Outcome",
    explanation:
      '"Converts better" implies measurable CRO/analytics goals that are not defined.',
    suggestedClarification:
      "What specific action counts as a conversion (e.g., form submissions, bookings, signups), and how will we measure success?",
  },
  {
    pattern: /\buser[- ]friendly\b/gi,
    term: "user-friendly",
    category: "Outcome",
    explanation:
      '"User-friendly" is broad—it could mean mobile responsiveness, accessibility, or fewer steps in a flow.',
    suggestedClarification:
      "Are there specific usability pain points or accessibility standards (like WCAG) you need us to address?",
  },
  {
    pattern: /\bresponsive\b/gi,
    term: "responsive",
    category: "Scope",
    explanation:
      "Needs clarity on whether mobile-first, tablet breakpoints, or specific devices are required.",
    suggestedClarification:
      "Should we prioritize mobile-first layouts alongside desktop, and are there specific devices/browsers to test?",
  },
  {
    pattern: /\baffordable\b|\bcheap\b|\bbudget[- ]friendly\b/gi,
    term: "budget-sensitive phrasing",
    category: "Scope",
    explanation:
      "Indicates price sensitivity without stating an actual budget range.",
    suggestedClarification:
      "What budget range do you have allocated so we can recommend the right scope?",
  },
];
