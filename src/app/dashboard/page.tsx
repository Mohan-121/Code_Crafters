"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Columns3,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutGrid,
  Loader2,
  Plus,
  Search,
  Share2,
  Sparkles,
  Table as TableIcon,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

interface BriefSummary {
  id: string;
  title: string;
  projectType: string;
  excerpt: string;
  readinessScore: number;
  status: "draft" | "review" | "ready" | "archived";
  shareToken: string | null;
  clientName: string;
  clientCompany: string;
  targetBudget: string;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  total: number;
  avgReadiness: number;
  readyCount: number;
  sharedCount: number;
}

type ViewMode = "grid" | "table" | "kanban";

const STATUS_COLUMNS: Array<{
  key: BriefSummary["status"];
  label: string;
  dot: string;
}> = [
  { key: "draft", label: "Draft", dot: "bg-slate-400" },
  { key: "review", label: "In Review", dot: "bg-amber-500" },
  { key: "ready", label: "Ready", dot: "bg-emerald-500" },
  { key: "archived", label: "Archived", dot: "bg-slate-300" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, authLoading, toast } = useApp();

  const [briefs, setBriefs] = useState<BriefSummary[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    avgReadiness: 0,
    readyCount: 0,
    sharedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkStatus = async (nextStatus: BriefSummary["status"]) => {
    if (selectedIds.size === 0) return;
    await Promise.all(
      Array.from(selectedIds).map((id) =>
        fetch(`/api/briefs/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        })
      )
    );
    toast(`Updated ${selectedIds.size} brief(s) to ${nextStatus}`, "success");
    setSelectedIds(new Set());
    void loadBriefs();
  };

  const handleBulkExport = () => {
    const selected = briefs.filter((b) => selectedIds.has(b.id));
    if (selected.length === 0) return;
    const blob = new Blob([JSON.stringify(selected, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `briefready-export-${selected.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${selected.length} brief(s)`, "success");
  };

  const loadBriefs = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (typeFilter !== "all") params.set("projectType", typeFilter);

      const res = await fetch(`/api/briefs?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          briefs: BriefSummary[];
          stats: DashboardStats;
        };
        setBriefs(data.briefs);
        setStats(data.stats);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/dashboard");
      return;
    }
    if (user) {
      void loadBriefs();
    }
  }, [authLoading, user, router, loadBriefs]);

  const handleCreateBrief = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "New Project Brief",
          sourceText: "",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { id: string };
        router.push(`/workspace/${data.id}`);
      } else {
        toast("Failed to create brief", "error");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicateBrief = async (id: string) => {
    const res = await fetch(`/api/briefs/${id}/duplicate`, { method: "POST" });
    if (res.ok) {
      toast("Brief duplicated", "success");
      void loadBriefs();
    } else {
      toast("Failed to duplicate brief", "error");
    }
  };

  const handleStatusChange = async (
    id: string,
    nextStatus: BriefSummary["status"]
  ) => {
    const res = await fetch(`/api/briefs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast(`Moved to ${nextStatus}`, "info");
      void loadBriefs();
    }
  };

  const handleDeleteBrief = async (id: string) => {
    const res = await fetch(`/api/briefs/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Brief deleted", "info");
      void loadBriefs();
    }
  };

  const scoreBadgeClass = (score: number) =>
    score >= 75
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900"
      : score >= 40
      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900"
      : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900";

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
              Project Briefs Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Manage discovery briefs, track readiness scores, and review
              client sign-offs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4 text-blue-600" />
              From Template
            </Link>
            <button
              type="button"
              onClick={handleCreateBrief}
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              New Brief
            </button>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Briefs",
              value: stats.total,
              icon: FolderKanban,
              color:
                "text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
            },
            {
              label: "Avg Readiness",
              value: `${stats.avgReadiness}%`,
              icon: Sparkles,
              color:
                "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400",
            },
            {
              label: "Ready to Build",
              value: stats.readyCount,
              icon: CheckCircle2,
              color:
                "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
            },
            {
              label: "Active Client Portals",
              value: stats.sharedCount,
              icon: Share2,
              color:
                "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters + View Switcher */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search briefs by title or client text..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="ready">Ready</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by project type"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">All Project Types</option>
              <option value="Marketing Site">Marketing Site</option>
              <option value="Web App">Web App</option>
              <option value="UI Redesign">UI Redesign</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="General Web Project">General Web Project</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
              {(
                [
                  { id: "grid", icon: LayoutGrid, label: "Grid view" },
                  { id: "table", icon: TableIcon, label: "Table view" },
                  { id: "kanban", icon: Columns3, label: "Kanban view" },
                ] as const
              ).map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    aria-label={v.label}
                    title={v.label}
                    className={`rounded-lg p-1.5 transition ${
                      viewMode === v.id
                        ? "bg-white text-blue-600 shadow-2xs dark:bg-slate-800 dark:text-blue-400"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Briefs Content */}
        {selectedIds.size > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/90 px-4 py-2.5 text-xs dark:border-blue-900 dark:bg-blue-950/60">
            <span className="font-semibold text-blue-900 dark:text-blue-200">
              {selectedIds.size} brief(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkStatus("ready")}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Mark Ready
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatus("archived")}
                className="rounded-lg bg-slate-700 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
              >
                Archive
              </button>
              <button
                type="button"
                onClick={handleBulkExport}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="px-2 py-1 font-medium text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : briefs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <FileText className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                No briefs found
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Create a new brief or start from a template to begin triage.
              </p>
              <button
                type="button"
                onClick={handleCreateBrief}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Create First Brief
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {briefs.map((brief) => (
                <div
                  key={brief.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(brief.id)}
                          onChange={() => toggleSelect(brief.id)}
                          aria-label={`Select ${brief.title}`}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                        <Link
                          href={`/workspace/${brief.id}`}
                          className="line-clamp-1 text-base font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {brief.title}
                        </Link>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scoreBadgeClass(
                          brief.readinessScore
                        )}`}
                      >
                        {brief.readinessScore}%
                      </span>
                    </div>

                    {(brief.clientName || brief.clientCompany) && (
                      <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {[brief.clientName, brief.clientCompany]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {brief.projectType}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {brief.status}
                      </span>
                      {brief.shareToken && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          <Share2 className="h-3 w-3" /> Shared
                        </span>
                      )}
                      {brief.approvedBy && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Approved
                        </span>
                      )}
                    </div>

                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {brief.excerpt ||
                        "Empty draft — paste a client request to analyze."}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400">
                      {new Date(brief.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/workspace/${brief.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDuplicateBrief(brief.id)}
                        aria-label={`Duplicate ${brief.title}`}
                        title="Duplicate brief"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBrief(brief.id)}
                        aria-label={`Delete ${brief.title}`}
                        title="Delete brief"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === "table" ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Brief</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Readiness</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {briefs.map((brief) => (
                    <tr
                      key={brief.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/workspace/${brief.id}`}
                          className="font-semibold text-slate-900 hover:text-blue-600 dark:text-white"
                        >
                          {brief.title}
                        </Link>
                        {brief.approvedBy && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Approved
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {brief.clientCompany || brief.clientName || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {brief.projectType}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${scoreBadgeClass(
                            brief.readinessScore
                          )}`}
                        >
                          {brief.readinessScore}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={brief.status}
                          onChange={(e) =>
                            handleStatusChange(
                              brief.id,
                              e.target.value as BriefSummary["status"]
                            )
                          }
                          aria-label={`Status for ${brief.title}`}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs capitalize dark:border-slate-700 dark:bg-slate-950"
                        >
                          <option value="draft">Draft</option>
                          <option value="review">In Review</option>
                          <option value="ready">Ready</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/workspace/${brief.id}`}
                            className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-600 dark:bg-slate-800"
                          >
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDuplicateBrief(brief.id)}
                            aria-label={`Duplicate ${brief.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBrief(brief.id)}
                            aria-label={`Delete ${brief.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {STATUS_COLUMNS.map((col) => {
                const colBriefs = briefs.filter((b) => b.status === col.key);
                return (
                  <div
                    key={col.key}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                        {col.label}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {colBriefs.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {colBriefs.map((brief) => (
                        <div
                          key={brief.id}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/workspace/${brief.id}`}
                              className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white"
                            >
                              {brief.title}
                            </Link>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${scoreBadgeClass(
                                brief.readinessScore
                              )}`}
                            >
                              {brief.readinessScore}%
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {brief.projectType}
                            {brief.clientCompany ? ` · ${brief.clientCompany}` : ""}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <select
                              value={brief.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  brief.id,
                                  e.target.value as BriefSummary["status"]
                                )
                              }
                              aria-label={`Move ${brief.title}`}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] capitalize dark:border-slate-700 dark:bg-slate-950"
                            >
                              <option value="draft">Draft</option>
                              <option value="review">In Review</option>
                              <option value="ready">Ready</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDuplicateBrief(brief.id)}
                              title="Duplicate"
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {colBriefs.length === 0 && (
                        <p className="py-6 text-center text-xs text-slate-400">
                          No briefs
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
