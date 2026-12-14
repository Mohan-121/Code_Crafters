import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />

      <main id="main-content" className="flex-1">
        <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              About BriefReady
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Built to eliminate scope creep and AI hallucinations in client
              discovery
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Most project failures start in the first 48 hours—when an agency
              or developer reads a 2-sentence WhatsApp message and silently
              assumes page counts, tech stacks, or deadlines. BriefReady makes
              every assumption visible before a single line of code is written.
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Cpu className="h-7 w-7 text-blue-600 dark:text-blue-400" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                2-Pass Verification
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Whether running in Deterministic Mode or LLM-Verified Mode,
                every extracted fact is checked by our verbatim verifier
                against exact character indices in the original request.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <ShieldAlert className="h-7 w-7 text-amber-600 dark:text-amber-400" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                Strict Completeness Rubrics
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                BriefReady scores every brief across 10 core discovery fields
                (deliverable, scope, timeline, budget, hosting, revisions,
                definition of done) and ranks missing decisions by project risk.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Lock className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                Local-First &amp; Private
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Use the guest sandbox purely in browser{" "}
                <code>localStorage</code>, or create an account to store briefs
                in your local SQLite database with HTTP-only session cookies.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50/70 py-14 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Our Anti-Hallucination Guarantees
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              {[
                "Never invents page counts, timelines, budgets, or tech stacks not present in the client text.",
                "Untrusted client text is strictly delimited and never executed as instructions.",
                "Every confirmed item links directly to its exact highlighted quote in the original request.",
                "Client share links expose only the unanswered clarifying questions—never internal notes.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/workspace"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Try the Workspace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
