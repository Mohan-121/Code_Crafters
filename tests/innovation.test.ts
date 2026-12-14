import { describe, expect, it } from "vitest";
import { generateProjectBlueprint } from "../src/lib/blueprint-generator";
import { buildBriefAnalysis } from "../src/lib/brief-engine";
import { detectClientPersona } from "../src/lib/communication-coach";

describe("Visual Sitemap & User-Flow Blueprint Generator", () => {
  it("generates confirmed nodes for stated features and TBC nodes for missing infra", () => {
    const analysis = buildBriefAnalysis(
      "Build a SaaS web app with user login, booking calendar, and Stripe checkout."
    );
    const bp = generateProjectBlueprint(analysis);

    expect(bp.nodes.some((n) => n.id === "node-auth" && n.status === "confirmed")).toBe(true);
    expect(bp.nodes.some((n) => n.id === "node-booking" && n.status === "confirmed")).toBe(true);
    expect(bp.nodes.some((n) => n.id === "node-payments" && n.status === "confirmed")).toBe(true);
    expect(bp.nodes.some((n) => n.id === "node-hosting" && n.status === "tbc")).toBe(true);
    expect(bp.edges.length).toBeGreaterThan(0);
  });
});

describe("Client Persona & Communication Coach", () => {
  it("detects Informal / Hinglish Chat persona", () => {
    const analysis = buildBriefAnalysis(
      "Bhai meri bakery ke liye ek achha sa website banana hai jaldi kal tak."
    );
    const persona = detectClientPersona(analysis);
    expect(persona.personaName).toBe("Informal / Hinglish Chat");
    expect(persona.dos.length).toBeGreaterThan(0);
    expect(persona.donts.length).toBeGreaterThan(0);
  });

  it("detects Urgent Founder persona on ASAP English requests", () => {
    const analysis = buildBriefAnalysis(
      "Need a portfolio site redesigned ASAP by tomorrow."
    );
    const persona = detectClientPersona(analysis);
    expect(persona.personaName).toBe("Urgent Founder");
  });
});
