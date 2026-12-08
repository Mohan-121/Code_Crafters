import { BriefFieldKey, ProjectType, RiskLevel } from "@/lib/types";

export interface RubricRequirement {
  fieldKey: BriefFieldKey;
  title: string;
  risk: RiskLevel;
  whyItMatters: string;
  questionFriendly: string;
  questionFormal: string;
  /** Weight used in Brief Readiness Score (0-100%) */
  weight: number;
}

const COMMON_RUBRIC: RubricRequirement[] = [
  {
    fieldKey: "deliverable",
    title: "Primary Deliverable & Format",
    risk: "High",
    whyItMatters: "Without a clear deliverable, scope and tech stack cannot be estimated.",
    questionFriendly: "Just to be sure—are we building a full website, a single landing page, or a web app?",
    questionFormal: "Could you confirm the exact primary deliverable (e.g., marketing website, landing page, or web application)?",
    weight: 15,
  },
  {
    fieldKey: "scopeAndPages",
    title: "Page Count & Core Sections",
    risk: "High",
    whyItMatters: "Each extra page or complex section adds design, copy, and QA hours.",
    questionFriendly: "Roughly how many pages or sections do you have in mind (e.g., Home, About, Contact)?",
    questionFormal: "Could you specify the required pages or key sections to be included in the initial scope?",
    weight: 15,
  },
  {
    fieldKey: "coreFeatures",
    title: "Functional Features & Integrations",
    risk: "High",
    whyItMatters: "Forms, booking, payments, or CRM integrations change effort from hours to weeks.",
    questionFriendly: "Besides displaying info, what interactive features do you need (like a contact form, booking, or payments)?",
    questionFormal: "Please list any required interactive features or third-party integrations (e.g., forms, CRM routing, payments, or authentication).",
    weight: 12,
  },
  {
    fieldKey: "timeline",
    title: "Target Launch Date & Milestones",
    risk: "High",
    whyItMatters: "Vague urgency ('quickly', 'ASAP') causes misaligned delivery expectations.",
    questionFriendly: "What specific target date are you hoping to launch by, and is there a fixed event driving it?",
    questionFormal: "What is your target launch date, and are there any fixed milestone deadlines we should plan around?",
    weight: 12,
  },
  {
    fieldKey: "contentOwnership",
    title: "Copywriting, Photos & Brand Assets Ownership",
    risk: "High",
    whyItMatters: "Waiting on client text/photos is the #1 cause of delayed freelance launches.",
    questionFriendly: "Will you be providing the text, photos, and logo, or would you like us to help source/write them?",
    questionFormal: "Could you confirm who will provide the final copy, photography, and brand assets (logo, brand colors/fonts)?",
    weight: 12,
  },
  {
    fieldKey: "domainAndHosting",
    title: "Domain, Hosting & Deployment Setup",
    risk: "Medium",
    whyItMatters: "Clarifies whether domain purchase, DNS, and hosting fees are included or client-owned.",
    questionFriendly: "Do you already have a domain name and hosting set up, or do you need help getting those live?",
    questionFormal: "Do you currently own a domain and hosting account, or should deployment and hosting setup be included in the scope?",
    weight: 8,
  },
  {
    fieldKey: "budget",
    title: "Budget Range",
    risk: "Medium",
    whyItMatters: "Helps tailor the technical approach (template vs. custom) before quoting.",
    questionFriendly: "Do you have a rough budget range in mind so I can suggest the best approach?",
    questionFormal: "Could you share your allocated budget range for this project so we can propose an appropriately scoped solution?",
    weight: 8,
  },
  {
    fieldKey: "revisionRounds",
    title: "Included Revision Rounds",
    risk: "Medium",
    whyItMatters: "Prevents endless unpaid design tweaks after initial delivery.",
    questionFriendly: "Are you comfortable with 2 structured rounds of revisions included before final sign-off?",
    questionFormal: "To keep the timeline predictable, we typically include two rounds of revisions—does that align with your review process?",
    weight: 8,
  },
  {
    fieldKey: "definitionOfDone",
    title: "Definition of Done & Acceptance Criteria",
    risk: "High",
    whyItMatters: "Defines when the project is officially complete and final payment is due.",
    questionFriendly: "What does 'done and ready to launch' look like for you (e.g., mobile tested, live on your domain)?",
    questionFormal: "What specific acceptance criteria must be met for final sign-off and launch (e.g., mobile responsiveness, analytics, live deployment)?",
    weight: 10,
  },
];

const DOMAIN_OVERRIDES: Record<ProjectType, Partial<Record<BriefFieldKey, Partial<RubricRequirement>>>> = {
  "Marketing Site": {
    coreFeatures: {
      title: "Lead Capture, Menu/Catalog & SEO Basics",
      questionFriendly: "Do you need a contact form, menu/service list, or Google Maps embed on the site?",
      questionFormal: "Which conversion or informational features are required (e.g., contact form routing, service/menu listings, or basic SEO metadata)?",
    },
  },
  "Web App": {
    scopeAndPages: {
      title: "User Roles, Core Screens & Data Flows",
      questionFriendly: "Who will use the app (e.g., admins vs. regular users), and what are the main screens they need?",
      questionFormal: "Could you outline the primary user roles, core screens, and key workflows required in v1?",
    },
    coreFeatures: {
      title: "Auth, Database & API Integrations",
      questionFriendly: "Does the app need user login, saved data, or connections to external APIs/payments?",
      questionFormal: "Please confirm requirements for authentication, data persistence, and any third-party API or payment integrations.",
    },
  },
  "UI Redesign": {
    scopeAndPages: {
      title: "Current Site URL, Tech Stack & Pages to Redesign",
      questionFriendly: "Can you share the current site link and which specific pages we are redesigning?",
      questionFormal: "Could you share the current website URL, its existing tech stack/CMS, and the exact pages included in the redesign?",
    },
    definitionOfDone: {
      title: "Conversion Metrics & Redesign Success Criteria",
      questionFriendly: "How will we measure if the redesign is working better (e.g., more form clicks or bookings)?",
      questionFormal: "What target metric or UX benchmark defines a successful redesign (e.g., form conversion rate, bounce reduction, or Lighthouse score)?",
    },
  },
  "E-Commerce": {
    coreFeatures: {
      title: "Product Catalog, Cart & Payment Gateway",
      questionFriendly: "How many products are you selling, and which payment method (Stripe, Razorpay, etc.) do you prefer?",
      questionFormal: "Could you confirm the initial product count, shipping/tax rules, and preferred payment gateway?",
    },
  },
  "General Web Project": {},
};

export function getRubricForProjectType(projectType: ProjectType): RubricRequirement[] {
  const overrides = DOMAIN_OVERRIDES[projectType] || {};
  return COMMON_RUBRIC.map((item) => {
    const override = overrides[item.fieldKey];
    return override ? { ...item, ...override } : item;
  });
}

export const BRIEF_FIELD_LABELS: Record<BriefFieldKey, string> = {
  deliverable: "Primary Deliverable",
  targetDomain: "Business / Domain",
  scopeAndPages: "Scope & Pages",
  coreFeatures: "Core Features",
  timeline: "Timeline / Deadline",
  contentOwnership: "Content & Assets Owner",
  domainAndHosting: "Domain & Hosting",
  budget: "Budget Range",
  revisionRounds: "Revision Rounds",
  definitionOfDone: "Definition of Done",
};
