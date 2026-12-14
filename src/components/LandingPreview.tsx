"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  Quote,
} from "lucide-react";

type PreviewTab = "raw" | "verified" | "questions";

export function LandingPreview() {
  const [tab, setTab] = useState<PreviewTab>("verified");

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            BriefReady Live Triage Preview
          </span>
        </div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300">
          Readiness: 48%
        </span>
      </div>

      <div className="flex border-b border-slate-200 bg-white px-3 pt-2 dark:border-slate-800 dark:bg-slate-900">
        {(
          [
            { id: "raw", label: "1. Raw Client Text", icon: FileText },
            { id: "verified", label: "2. Cited Facts", icon: CheckCircle2 },
            { id: "questions", label: "3. Risk Questions", icon: HelpCircle },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="min-h-[250px] p-5 text-sm">
        {tab === "raw" && (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pasted WhatsApp / Email Thread
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              &ldquo;Hi! We want a{" "}
              <mark className="rounded bg-amber-200/80 px-1 text-slate-900">
                user-friendly
              </mark>{" "}
              <mark className="rounded bg-emerald-200/80 px-1 text-slate-900">
                booking web app for our dental clinic
              </mark>{" "}
              with{" "}
              <mark className="rounded bg-emerald-200/80 px-1 text-slate-900">
                patient login and appointment calendar
              </mark>
              . Hoping to launch{" "}
              <mark className="rounded bg-amber-200/80 px-1 text-slate-900">
                soon
              </mark>
              , budget is{" "}
              <mark className="rounded bg-emerald-200/80 px-1 text-slate-900">
                around $2,500
              </mark>{" "}
              and we have our brand colors ready.&rdquo;
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Green = Verbatim confirmed facts · Amber = Ambiguous terms flagged
              automatically.
            </p>
          </div>
        )}

        {tab === "verified" && (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Confirmed Deliverable: Web App
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  <Quote className="h-3 w-3" /> Exact Quote Verified
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                &ldquo;booking web app for our dental clinic&rdquo; · &ldquo;patient
                login and appointment calendar&rdquo;
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" /> Ambiguity Flagged:
                  &ldquo;soon&rdquo; &amp; &ldquo;user-friendly&rdquo;
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                No target launch date or HIPAA/compliance requirements specified.
                Refuses to guess timelines.
              </p>
            </div>
          </div>
        )}

        {tab === "questions" && (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/30">
              <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                High Risk · Scope
              </span>
              <p className="mt-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                Does the appointment calendar need two-way sync with an existing
                clinic PMS/EHR system, or is it standalone?
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
              <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                Medium Risk · Timeline
              </span>
              <p className="mt-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                What specific target date are you aiming for when you say
                &ldquo;soon&rdquo;?
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
