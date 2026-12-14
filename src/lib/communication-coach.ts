import { BriefAnalysisResult } from "./types";

export interface ClientPersonaProfile {
  personaName:
    | "Urgent Founder"
    | "Informal / Hinglish Chat"
    | "Vague Visionary"
    | "Structured Buyer";
  summary: string;
  recommendedChannel: string;
  dos: string[];
  donts: string[];
}

export function detectClientPersona(
  analysis: BriefAnalysisResult
): ClientPersonaProfile {
  const lower = analysis.sourceText.toLowerCase();
  const isMultilingual = analysis.detectedLanguageHints.length > 1;
  const hasUrgency = /\b(asap|urgent|tomorrow|today|kal tak|jaldi|quickly)\b/i.test(
    lower
  );

  if (isMultilingual) {
    return {
      personaName: "Informal / Hinglish Chat",
      summary:
        "Client communicates in casual chat/Hinglish. Long formal emails will likely go unread.",
      recommendedChannel: "WhatsApp / Short Bulleted Voice + Text",
      dos: [
        "Send 3–4 short, numbered questions in plain conversational language.",
        "Confirm exact launch date and budget range before starting mockups.",
      ],
      donts: [
        "Don't send a 10-page legal PDF before aligning on basic scope.",
        "Don't assume 'jaldi' means the same deadline to both sides.",
      ],
    };
  }

  if (hasUrgency) {
    return {
      personaName: "Urgent Founder",
      summary:
        "Client is optimizing for speed-to-market and may skip critical technical decisions.",
      recommendedChannel: "15-Min Call + Crisp MVP Scope Option",
      dos: [
        "Propose a Phase 1 MVP launch vs. Phase 2 full feature set.",
        "Lock asset delivery dates (logo, copy, credentials) upfront.",
      ],
      donts: [
        "Don't commit to a hard deadline without confirming scope & assets.",
        "Don't absorb unstated integrations under a rush timeline.",
      ],
    };
  }

  if (analysis.vagueTerms.length >= 2 || analysis.readinessScore < 45) {
    return {
      personaName: "Vague Visionary",
      summary:
        "Client uses subjective aesthetic/outcome words ('modern', 'clean') without concrete specs.",
      recommendedChannel: "Visual Reference Links + Interactive Portal",
      dos: [
        "Ask for 2–3 reference websites they like and why.",
        "Include explicit revision-round caps in your SOW.",
      ],
      donts: [
        "Don't start UI design until 'modern/clean' is anchored to references.",
        "Don't quote a fixed price without a contingency buffer.",
      ],
    };
  }

  return {
    personaName: "Structured Buyer",
    summary:
      "Client provided clear, actionable requirements with strong discovery readiness.",
    recommendedChannel: "Formal Proposal / SOW + Milestone Sign-Off",
    dos: [
      "Send the Milestone & Pricing Estimate alongside remaining edge-case questions.",
      "Share the Client Sign-Off Portal link to lock scope fast.",
    ],
    donts: [
      "Don't delay sending the quote—structured buyers compare agencies quickly.",
    ],
  };
}
