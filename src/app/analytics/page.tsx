"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Loader2,
  Share2,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

interface AnalyticsData {
  totalBriefs: number;
  avgReadiness: number;
  sharedCount: number;
  approvedCount: number;
  totalHoursProtected: number;
  totalDollarsProtected: number;
  statusCounts: {
    draft: number;
    review: number;
    ready: number;
    archived: number;
  };
  byProjectType: Array<{ type: string; count: number }>;
  topMissingDecisions: Array<{ title: string; count: number }>;
  topVagueTerms: Array<{ term: string; count: number }>;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, authLoading } = useApp();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/analytics");
      return;
    }
    if (!user) return;

    fetch("/api/analytics", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json) setData(json as AnalyticsData);
      })
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <SiteNavbar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Executive Discovery Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Portfolio readiness trends, recurring scope blockers, and client
              sign-off conversion.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Back to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 flex h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
          </div>
        ) : !data ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500">Unable to load analytics.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Top KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Total Portfolio Briefs",
                  value: data.totalBriefs,
                  icon: FolderKanban,
                },
                {
                  label: "Average Readiness",
                  value: `${data.avgReadiness}%`,
                  icon: Sparkles,
                },
                {
                  label: "Portals Shared",
                  value: data.sharedCount,
                  icon: Share2,
                },
                {
                  label: "Client Scope Approvals",
                  value: data.approvedCount,
                  icon: CheckCircle2,
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="glass-card flex items-center justify-between rounded-2xl border border-slate-200/80 p-5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {kpi.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                        {kpi.value}
                      </p>
                    </div>
                    <div className="brand-soft-badge flex h-11 w-11 items-center justify-center rounded-xl">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scope-Creep Protection ROI Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-6 py-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Estimated Scope-Creep Protection ROI
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  Rework prevented across your portfolio by catching
                  contradictions, vague terms, and missing decisions early.
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Hours Protected
                  </p>
                  <p className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                    {data.totalHoursProtected} hrs
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Value Protected
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    ${data.totalDollarsProtected.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Pipeline Status Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                  Pipeline Status Distribution
                </h2>
                <div className="mt-5 space-y-3.5">
                  {(
                    [
                      { key: "draft", label: "Draft", color: "bg-slate-400" },
                      {
                        key: "review",
                        label: "In Review",
                        color: "bg-amber-500",
                      },
                      {
                        key: "ready",
                        label: "Ready to Build",
                        color: "bg-emerald-500",
                      },
                      {
                        key: "archived",
                        label: "Archived",
                        color: "bg-slate-300",
                      },
                    ] as const
                  ).map((item) => {
                    const count = data.statusCounts[item.key];
                    const pct =
                      data.totalBriefs > 0
                        ? Math.round((count / data.totalBriefs) * 100)
                        : 0;
                    return (
                      <div key={item.key}>
                        <div className="mb-1 flex justify-between text-xs font-medium">
                          <span className="text-slate-700 dark:text-slate-300">
                            {item.label}
                          </span>
                          <span className="text-slate-500">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Project Type Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Briefs by Project Type
                </h2>
                {data.byProjectType.length === 0 ? (
                  <p className="mt-6 text-xs text-slate-500">
                    Create briefs to see category analytics.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3.5">
                    {data.byProjectType.map((row) => {
                      const pct =
                        data.totalBriefs > 0
                          ? Math.round((row.count / data.totalBriefs) * 100)
                          : 0;
                      return (
                        <div key={row.type}>
                          <div className="mb-1 flex justify-between text-xs font-medium">
                            <span className="text-slate-700 dark:text-slate-300">
                              {row.type}
                            </span>
                            <span className="text-slate-500">
                              {row.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="brand-gradient h-full rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Top Discovery Blockers & Vague Terms */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Most Frequent Missing Decisions
                </h2>
                {data.topMissingDecisions.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No missing decisions recorded yet.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {data.topMissingDecisions.map((m) => (
                      <li
                        key={m.title}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-950"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {m.title}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          {m.count} brief(s)
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Ambiguous Client Buzzwords
                </h2>
                {data.topVagueTerms.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No ambiguous terms flagged yet.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {data.topVagueTerms.map((v) => (
                      <span
                        key={v.term}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                      >
                        &ldquo;{v.term}&rdquo;
                        <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {v.count}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
