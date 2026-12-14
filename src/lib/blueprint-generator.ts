import { BriefAnalysisResult } from "./types";

export interface BlueprintNode {
  id: string;
  label: string;
  layer: "entry" | "core" | "infra";
  status: "confirmed" | "tbc";
  citation?: string;
}

export interface BlueprintEdge {
  from: string;
  to: string;
}

export interface ProjectBlueprint {
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
}

export function generateProjectBlueprint(
  analysis: BriefAnalysisResult
): ProjectBlueprint {
  const lower = analysis.sourceText.toLowerCase();
  const nodes: BlueprintNode[] = [];
  const edges: BlueprintEdge[] = [];

  const findCitation = (pattern: RegExp): string | undefined => {
    const match = analysis.confirmed.find((c) => pattern.test(c.quote));
    if (match) return match.quote;
    const raw = analysis.sourceText.match(pattern);
    return raw?.[0];
  };

  // Entry node
  const homeCitation = findCitation(/\b(home|landing|website|site|storefront|app)\b/i);
  nodes.push({
    id: "node-entry",
    label:
      analysis.projectType === "E-Commerce"
        ? "Storefront Home"
        : analysis.projectType === "Web App"
        ? "App Entry / Landing"
        : "Home / Landing Page",
    layer: "entry",
    status: homeCitation ? "confirmed" : "tbc",
    citation: homeCitation,
  });

  // Core feature nodes derived strictly from confirmed text
  if (/\b(login|auth|account|patient|sign up)\b/i.test(lower)) {
    nodes.push({
      id: "node-auth",
      label: "Auth & User Accounts",
      layer: "core",
      status: "confirmed",
      citation: findCitation(/\b(login|auth|account|patient|sign up)\b/i),
    });
    edges.push({ from: "node-entry", to: "node-auth" });
  }

  if (/\b(booking|calendar|appointment|schedule)\b/i.test(lower)) {
    nodes.push({
      id: "node-booking",
      label: "Booking & Calendar",
      layer: "core",
      status: "confirmed",
      citation: findCitation(/\b(booking|calendar|appointment|schedule)\b/i),
    });
    edges.push({ from: "node-entry", to: "node-booking" });
  }

  if (/\b(stripe|razorpay|payment|checkout|cart|product|subscription)\b/i.test(lower)) {
    nodes.push({
      id: "node-payments",
      label: "Catalog & Checkout",
      layer: "core",
      status: "confirmed",
      citation: findCitation(
        /\b(stripe|razorpay|payment|checkout|cart|product|subscription)\b/i
      ),
    });
    edges.push({ from: "node-entry", to: "node-payments" });
  }

  if (/\b(dashboard|inventory|analytics|admin|export)\b/i.test(lower)) {
    nodes.push({
      id: "node-dashboard",
      label: "Dashboard / Admin",
      layer: "core",
      status: "confirmed",
      citation: findCitation(/\b(dashboard|inventory|analytics|admin|export)\b/i),
    });
    edges.push({
      from: nodes.some((n) => n.id === "node-auth") ? "node-auth" : "node-entry",
      to: "node-dashboard",
    });
  }

  if (/\b(contact|form|whatsapp|maps|blog|cms|about|pricing)\b/i.test(lower)) {
    nodes.push({
      id: "node-content",
      label: "Content & Lead Capture",
      layer: "core",
      status: "confirmed",
      citation: findCitation(
        /\b(contact|form|whatsapp|maps|blog|cms|about|pricing)\b/i
      ),
    });
    edges.push({ from: "node-entry", to: "node-content" });
  }

  // Fallback core node if none matched
  if (nodes.filter((n) => n.layer === "core").length === 0) {
    nodes.push({
      id: "node-core-tbc",
      label: "Core Pages & Flows (TBC)",
      layer: "core",
      status: "tbc",
    });
    edges.push({ from: "node-entry", to: "node-core-tbc" });
  }

  // Infra / Launch nodes (confirmed vs TBC)
  const hostingField = analysis.briefFields.find(
    (f) => f.key === "domainAndHosting"
  );
  nodes.push({
    id: "node-hosting",
    label:
      hostingField?.status === "confirmed"
        ? "Hosting & Domain"
        : "Hosting & Domain (TBC)",
    layer: "infra",
    status: hostingField?.status === "confirmed" ? "confirmed" : "tbc",
    citation: hostingField?.citations[0],
  });

  const contentField = analysis.briefFields.find(
    (f) => f.key === "contentOwnership"
  );
  nodes.push({
    id: "node-assets",
    label:
      contentField?.status === "confirmed"
        ? "Copy & Brand Assets"
        : "Copy & Assets (TBC)",
    layer: "infra",
    status: contentField?.status === "confirmed" ? "confirmed" : "tbc",
    citation: contentField?.citations[0],
  });

  const coreNodes = nodes.filter((n) => n.layer === "core");
  const anchor = coreNodes[0]?.id ?? "node-entry";
  edges.push({ from: anchor, to: "node-hosting" });
  edges.push({ from: anchor, to: "node-assets" });

  return { nodes, edges };
}
