"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  FileCheck2,
  Loader2,
  MessageSquareText,
  Send,
  ShieldCheck,
} from "lucide-react";

interface SharedQuestion {
  id: string;
  title: string;
  risk: "High" | "Medium" | "Low";
  whyItMatters: string;
  question: string;
}

interface SharedBriefData {
  title: string;
  projectType: string;
  clientCompany: string;
  readinessScore: number;
  approvedBy: string | null;
  approvedAt: string | null;
  agencyName: string;
  agencyTagline: string;
  palette: string;
  questions: SharedQuestion[];
  confirmedSummary: Array<{ label: string; value: string }>;
  deliverables: string[];
}

function SharePortalInner({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [data, setData] = useState<SharedBriefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portalTab, setPortalTab] = useState<"questions" | "approve">("questions");
  const [clientName, setClientName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/share/${token}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Share link not found.");
          return;
        }
        const loaded = json as SharedBriefData;
        setData(loaded);
        if (loaded.questions.length === 0) {
          setPortalTab("approve");
        }
      } catch {
        setError("Failed to load client portal.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [token]);

  const handleSubmitAnswers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    const formattedAnswers = data.questions
      .map((q) => ({
        question: q.question,
        answer: (answers[q.id] || "").trim(),
      }))
      .filter((a) => a.answer.length > 0);

    if (formattedAnswers.length === 0) {
      setError("Please answer at least one question before submitting.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/share/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "answers",
          clientName: clientName.trim(),
          answers: formattedAnswers,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not submit responses.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveScope = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError("Please enter your full name to approve.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/share/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          clientName: clientName.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not record approval.");
        return;
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              approvedBy: json.approvedBy,
              approvedAt: json.approvedAt,
            }
          : prev
      );
    } catch {
      setError("Network error while approving.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-palette={data?.palette || "ocean"}
      className="min-h-screen bg-slate-50 hero-mesh px-4 py-10 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 dark:text-white"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg brand-gradient text-white shadow-sm">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <span className="block font-bold leading-tight">
                {data?.agencyName || "BriefReady"}
              </span>
              {data?.agencyTagline && (
                <span className="block text-[11px] text-slate-500">
                  {data.agencyTagline}
                </span>
              )}
            </div>
          </Link>
          <span className="brand-soft-badge rounded-full px-3 py-1 text-xs font-semibold">
            Client Clarification &amp; Sign-Off Portal
          </span>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : error && !data ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-900 dark:bg-slate-900">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
              Portal Unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {error}
            </p>
          </div>
        ) : submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-sm dark:border-emerald-900 dark:bg-slate-900">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              Thank you, {clientName}!
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your answers have been sent directly to the project team so they
              can finalize the brief without any guesswork.
            </p>
          </div>
        ) : data ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 p-6 sm:p-8 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {data.projectType}
                  {data.clientCompany ? ` · ${data.clientCompany}` : ""}
                </span>
                {data.approvedBy && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approved by {data.approvedBy}
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                {data.title}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Review the confirmed scope or answer open questions to help us
                lock in your timeline.
              </p>
            </div>

            <div className="flex border-b border-slate-200 px-6 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPortalTab("questions")}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                  portalTab === "questions"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <MessageSquareText className="h-4 w-4" />
                Clarifying Questions ({data.questions.length})
              </button>
              <button
                type="button"
                onClick={() => setPortalTab("approve")}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                  portalTab === "approve"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileCheck2 className="h-4 w-4" />
                Scope Review &amp; Sign-Off
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {portalTab === "questions" ? (
                <form onSubmit={handleSubmitAnswers} className="space-y-6">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g., Priya Sharma"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  {data.questions.length === 0 ? (
                    <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                      All discovery questions are answered! Switch to the
                      &ldquo;Scope Review &amp; Sign-Off&rdquo; tab to approve.
                    </p>
                  ) : (
                    data.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-500">
                            Question {idx + 1} · {q.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              q.risk === "High"
                                ? "bg-rose-100 text-rose-700"
                                : q.risk === "Medium"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {q.risk} Risk
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
                          {q.question}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Why it matters: {q.whyItMatters}
                        </p>
                        <textarea
                          rows={2}
                          value={answers[q.id] || ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          placeholder="Type your answer here..."
                          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    ))
                  )}

                  {data.questions.length > 0 && (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {submitting ? "Submitting..." : "Submit Answers"}
                    </button>
                  )}
                </form>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Confirmed Scope Summary
                    </h2>
                    {data.confirmedSummary.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500">
                        Scope details are still being gathered.
                      </p>
                    ) : (
                      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                        {data.confirmedSummary.map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                          >
                            <dt className="text-[11px] font-semibold text-slate-500">
                              {item.label}
                            </dt>
                            <dd className="mt-0.5 text-xs font-medium text-slate-900 dark:text-slate-100">
                              {item.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>

                  {data.deliverables.length > 0 && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Confirmed Deliverables
                      </h2>
                      <ul className="mt-2 space-y-1.5">
                        {data.deliverables.map((d) => (
                          <li
                            key={d}
                            className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {data.approvedBy ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                      <p className="font-semibold">
                        Scope Approved by {data.approvedBy}
                      </p>
                      {data.approvedAt && (
                        <p className="mt-0.5 text-xs opacity-80">
                          Recorded on {new Date(data.approvedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ) : (
                    <form
                      onSubmit={handleApproveScope}
                      className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800"
                    >
                      <div>
                        <label
                          htmlFor="approve-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                        >
                          Full Name for Sign-Off
                        </label>
                        <input
                          id="approve-name"
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Enter your name to approve this scope"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {submitting ? "Recording Approval..." : "Approve Scope"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function SharePortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      }
    >
      <SharePortalInner params={params} />
    </Suspense>
  );
}
