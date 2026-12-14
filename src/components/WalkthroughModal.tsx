"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  Compass,
  Flame,
  GitBranch,
  LayoutDashboard,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    icon: ShieldCheck,
    badge: "Core Guarantee",
    title: "1. 2-Pass Zero-Hallucination Verifier & Span Ledger",
    description:
      "Every extracted requirement is verified character-for-character against the client's pasted text. Open the Verbatim Verification Ledger in Triage & Cite to inspect exact [start..end] offsets.",
    cta: "Test with Dental App Preset",
    href: "/workspace?preset=saas-mvp",
  },
  {
    icon: Flame,
    badge: "Security & Feasibility",
    title: "2. Prompt-Injection Shield & Contradiction Detector",
    description:
      "Treats client text strictly as untrusted data—embedded instructions are ignored. Also catches Timeline-vs-Complexity and Budget-vs-Scope conflicts with 1-click diplomatic pushback scripts.",
    cta: "Test Prompt Injection Shield",
    href: "/workspace?preset=prompt-injection",
  },
  {
    icon: Compass,
    badge: "Visual Intelligence",
    title: "3. 5-Axis Risk Radar & Visual Sitemap Blueprint",
    description:
      "Scores Scope Clarity, Timeline Realism, Budget Alignment, Asset Readiness, and Tech Predictability on an SVG Pentagon Radar, and auto-generates an exportable SVG Sitemap (Confirmed vs. TBC nodes).",
    cta: "Open Blueprint & Radar",
    href: "/workspace?preset=hinglish-chat",
  },
  {
    icon: Mic,
    badge: "Live Call Workflow",
    title: "4. Voice Dictation, Live Call Simulator & Meeting Mode",
    description:
      "Dictate call notes via Web Speech API, stream a simulated live discovery call, or launch Live Call Mode to capture spoken answers inline and auto-merge them into Timeline v2.",
    cta: "Try Live Call Simulator",
    href: "/workspace",
  },
  {
    icon: MessageSquareText,
    badge: "Client Psychology",
    title: "5. Persona Coach & 3-Angle Negotiation Playbook",
    description:
      "Detects the client's persona (Urgent Founder, Hinglish Chat, Vague Visionary, Structured Buyer) and prepares Phased MVP, Firm Boundary, and Value Upsell responses.",
    cta: "See Coach & Playbook",
    href: "/workspace?preset=bakery",
  },
  {
    icon: Calculator,
    badge: "Commercial & ROI",
    title: "6. Milestones Estimator, Scope Add-Ons & ROI Protection",
    description:
      "Generates phased milestones with risk-linked contingency buffers, live scope add-on pricing pills, SOW/Kickoff Pack exports, and quantified Scope-Creep Savings.",
    cta: "Open Estimator & SOW",
    href: "/workspace?preset=saas-mvp",
  },
  {
    icon: LayoutDashboard,
    badge: "Full-Stack SaaS",
    title: "7. Pre-Seeded Demo Agency, Analytics & White-Label Sign-Off",
    description:
      "Jump straight into our pre-populated Demo Agency account with Kanban/Table Dashboard, Executive Analytics, Internal Notes, 4 Color Palettes, and Branded Client Sign-Off Portals.",
    cta: "Launch Demo Agency (1-Click)",
    href: "DEMO_LOGIN",
  },
];

export function WalkthroughModal({ isOpen, onClose }: WalkthroughModalProps) {
  const router = useRouter();
  const { setUser, toast } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadingDemo, setLoadingDemo] = useState(false);

  if (!isOpen) return null;

  const step = TOUR_STEPS[activeIdx];
  const Icon = step.icon;

  const handleAction = async () => {
    if (step.href === "DEMO_LOGIN") {
      setLoadingDemo(true);
      try {
        const res = await fetch("/api/auth/demo", { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          toast("Signed into Demo Agency (PixelCraft Studio)", "success");
          onClose();
          router.push("/dashboard");
          router.refresh();
        }
      } finally {
        setLoadingDemo(false);
      }
      return;
    }
    onClose();
    router.push(step.href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Judge's Feature Walkthrough"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                BriefReady Interactive Walkthrough
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Explore every core innovation live in 1 click
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close walkthrough"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-12">
          <div className="border-b border-slate-200 bg-slate-50/80 p-3 md:col-span-5 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="space-y-1">
              {TOUR_STEPS.map((item, idx) => {
                const ItemIcon = item.icon;
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? "brand-gradient text-white shadow-sm"
                        : "text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-900"
                    }`}
                  >
                    <ItemIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <span className="brand-soft-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                <GitBranch className="h-3 w-3" />
                {step.badge}
              </span>
              <div className="mt-4 flex items-center gap-3">
                <div className="brand-soft-badge flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {step.description}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={activeIdx === TOUR_STEPS.length - 1}
                  onClick={() =>
                    setActiveIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                >
                  Next
                </button>
              </div>

              <button
                type="button"
                disabled={loadingDemo}
                onClick={handleAction}
                className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
              >
                {loadingDemo ? "Starting Demo..." : step.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
