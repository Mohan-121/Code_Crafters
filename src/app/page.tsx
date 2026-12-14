import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Globe2,
  History,
  Layers,
  MessageSquarePlus,
  Share2,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { DemoLoginButton } from "@/components/DemoLoginButton";
import { LandingPreview } from "@/components/LandingPreview";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SAMPLE_PRESETS } from "@/data/sample-presets";

const FEATURES = [
  {
    icon: FileSearch,
    title: "Verbatim Evidence Citations",
    description:
      "Every confirmed requirement is anchored to exact character offsets in the client's message—zero invented timelines, budgets, or tech stacks.",
  },
  {
    icon: Zap,
    title: "Ambiguity & Effort Guardrails",
    description:
      "Automatically flags vague buzzwords like 'modern', 'ASAP', 'clean', or 'user-friendly' and detects hidden scope multipliers.",
  },
  {
    icon: MessageSquarePlus,
    title: "Client Reply Merger",
    description:
      "Paste follow-up emails or WhatsApp replies and merge new answers into your brief without losing prior context.",
  },
  {
    icon: Share2,
    title: "Shareable Client Q&A Portal",
    description:
      "Send clients a clean, focused link showing only the unanswered clarifying questions. Their answers flow straight back into your workspace.",
  },
  {
    icon: History,
    title: "Timeline Audit Trail",
    description:
      "Track every revision (v1, v2, v3) as requirements evolve from initial discovery call to signed-off scope.",
  },
  {
    icon: Globe2,
    title: "Multilingual & Chat-Ready",
    description:
      "Handles messy Slack threads, forwarded emails, and Hinglish WhatsApp messages with deterministic fallback.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white bg-grid-pattern hero-mesh dark:border-slate-800/80 dark:bg-slate-950">
          <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-600/15" />
          <div className="pointer-events-none absolute top-10 right-1/4 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-600/15" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/70 dark:text-blue-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero-Hallucination Project Discovery
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Turn messy client chats into{" "}
                <span className="brand-gradient-text">
                  verified project briefs
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                BriefReady separates confirmed facts from assumptions. Paste any
                WhatsApp, Slack, or email thread to get cited requirements,
                readiness scoring, and risk-ranked clarifying questions—in
                seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/workspace"
                  className="inline-flex items-center gap-2 rounded-xl brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                >
                  Open Live Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <DemoLoginButton />
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Create Account
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  100% Verbatim Quote Verified
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Works Offline / Deterministic Mode
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Shareable Client Q&amp;A Links
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <LandingPreview />
            </div>
          </div>
        </section>

        {/* Metrics / Trust Strip */}
        <section className="border-b border-slate-200/80 bg-white/80 py-8 dark:border-slate-800/80 dark:bg-slate-950/80">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-6 lg:grid-cols-4">
            {[
              { value: "0%", label: "Hallucinated Assumptions" },
              { value: "10-Point", label: "Discovery Rubric" },
              { value: "2-Pass", label: "Verbatim Verification" },
              { value: "1-Click", label: "Client SOW & Portal" },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="brand-gradient-text text-2xl font-extrabold sm:text-3xl">
                  {stat.value}
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="border-b border-slate-200/80 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                How our 2-Pass Anti-Hallucination Engine works
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-400">
                Generic AI tools invent missing details to sound helpful.
                BriefReady refuses to guess—every claim must pass deterministic
                verification.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Paste or Upload Thread",
                  desc: "Drop in a raw client email, Slack dump, or WhatsApp chat—even informal Hinglish.",
                },
                {
                  step: "02",
                  title: "2-Pass Verbatim Verification",
                  desc: "Pass 1 extracts candidate facts; Pass 2 verifies every quote character-for-character against the source text.",
                },
                {
                  step: "03",
                  title: "Send Questions & Merge Replies",
                  desc: "Share a clean Q&A link with your client, merge their answers into Timeline v2, and export a ready-to-build brief.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Layers className="h-3.5 w-3.5" />
                Built for Real Discovery
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Everything you need from first message to signed scope
              </h2>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="group glass-card rounded-2xl border border-slate-200/80 p-6 ring-1 ring-slate-900/5 transition duration-200 hover:-translate-y-1 hover:border-blue-300 dark:border-slate-800 dark:ring-white/5 dark:hover:border-blue-700"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/60 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {f.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Presets Strip */}
        <section
          id="presets"
          className="border-t border-slate-200/80 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Try a live sample request
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Click any realistic client message to launch it directly in
                  the interactive workspace.
                </p>
              </div>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Browse all templates <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SAMPLE_PRESETS.slice(0, 3).map((preset) => (
                <Link
                  key={preset.id}
                  href={`/workspace?preset=${encodeURIComponent(preset.id)}`}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {preset.label}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {preset.channel}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      &ldquo;{preset.text}&rdquo;
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Analyze in Workspace <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-6 py-12 text-center text-white shadow-xl sm:px-12">
              <Sparkles className="mx-auto h-8 w-8 text-blue-400" />
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                Stop guessing what your client meant.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                Create a free account to save multi-project briefs, generate
                shareable client Q&amp;A portals, and track every scope
                decision.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Read How It Works
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
