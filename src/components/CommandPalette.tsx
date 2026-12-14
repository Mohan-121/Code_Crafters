"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  FolderKanban,
  Home,
  Info,
  LayoutTemplate,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

interface BriefQuickItem {
  id: string;
  title: string;
  projectType: string;
  readinessScore: number;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  isAuthenticated,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [briefs, setBriefs] = useState<BriefQuickItem[]>([]);

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    let cancelled = false;
    fetch("/api/briefs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.briefs) {
          setBriefs(data.briefs.slice(0, 8));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAuthenticated]);

  const actions = useMemo(() => {
    const base = [
      {
        id: "nav-home",
        label: "Go to Landing Page",
        hint: "/",
        icon: Home,
        run: () => router.push("/"),
      },
      {
        id: "nav-workspace",
        label: "Open Guest Workspace",
        hint: "/workspace",
        icon: Sparkles,
        run: () => router.push("/workspace"),
      },
      {
        id: "nav-templates",
        label: "Browse Brief Templates",
        hint: "/templates",
        icon: LayoutTemplate,
        run: () => router.push("/templates"),
      },
      {
        id: "nav-about",
        label: "About BriefReady",
        hint: "/about",
        icon: Info,
        run: () => router.push("/about"),
      },
      {
        id: "toggle-theme",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        hint: "Theme",
        icon: theme === "dark" ? Sun : Moon,
        run: () => onToggleTheme(),
      },
    ];

    if (isAuthenticated) {
      base.unshift(
        {
          id: "nav-dashboard",
          label: "Go to Project Dashboard",
          hint: "/dashboard",
          icon: FolderKanban,
          run: () => router.push("/dashboard"),
        },
        {
          id: "action-new-brief",
          label: "Create New Project Brief",
          hint: "Action",
          icon: Plus,
          run: async () => {
            const res = await fetch("/api/briefs", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title: "New Project Brief", sourceText: "" }),
            });
            if (res.ok) {
              const data = (await res.json()) as { id: string };
              router.push(`/workspace/${data.id}`);
            }
          },
        },
        {
          id: "nav-settings",
          label: "Account & Engine Settings",
          hint: "/settings",
          icon: Settings,
          run: () => router.push("/settings"),
        }
      );
    }

    return base;
  }, [isAuthenticated, theme, router, onToggleTheme]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const filteredActions = actions.filter(
    (a) => !q || a.label.toLowerCase().includes(q)
  );
  const filteredBriefs = briefs.filter(
    (b) =>
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.projectType.toLowerCase().includes(q)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-20 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search briefs..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filteredBriefs.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Your Briefs
              </p>
              {filteredBriefs.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(`/workspace/${b.id}`);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <FileText className="h-4 w-4 shrink-0 text-blue-600" />
                    <span className="truncate font-medium">{b.title}</span>
                  </span>
                  <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {b.readinessScore}%
                  </span>
                </button>
              ))}
            </div>
          )}

          <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Quick Actions
          </p>
          {filteredActions.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-slate-500">
              No matching commands.
            </p>
          ) : (
            filteredActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    void act.run();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <span>{act.label}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{act.hint}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950">
          <span>Navigate with clicks or search</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
