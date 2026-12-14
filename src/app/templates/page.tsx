"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookmarkPlus,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

interface TemplateItem {
  id: string;
  title: string;
  projectType: string;
  description: string;
  sourceText: string;
  isSystem: boolean;
}

export default function TemplatesPage() {
  const router = useRouter();
  const { user } = useApp();
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [projectType, setProjectType] = useState("Web App");
  const [description, setDescription] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    try {
      const res = await fetch("/api/templates", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { templates: TemplateItem[] };
        setTemplates(data.templates);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const handleUseTemplate = async (tpl: TemplateItem) => {
    if (user) {
      const res = await fetch("/api/briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tpl.title,
          projectType: tpl.projectType,
          sourceText: tpl.sourceText,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { id: string };
        router.push(`/workspace/${data.id}`);
        return;
      }
    }
    // Guest fallback: save to localStorage and open /workspace
    try {
      localStorage.setItem(
        "briefready_session_v2",
        JSON.stringify({ sourceText: tpl.sourceText, analysis: null, timeline: [] })
      );
    } catch {
      // ignore
    }
    router.push("/workspace");
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, projectType, description, sourceText }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save template.");
        return;
      }
      setTitle("");
      setDescription("");
      setSourceText("");
      setShowForm(false);
      void loadTemplates();
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    const res = await fetch(`/api/templates?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      void loadTemplates();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <SiteNavbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Brief Templates &amp; Presets
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Launch a discovery session from a curated industry preset or save
              your own reusable templates.
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <BookmarkPlus className="h-4 w-4" />
              {showForm ? "Cancel" : "Save Custom Template"}
            </button>
          )}
        </div>

        {showForm && (
          <form
            onSubmit={handleSaveTemplate}
            className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              New Custom Template
            </h2>
            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Template Title"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Web App">Web App</option>
                <option value="Marketing Site">Marketing Site</option>
                <option value="E-Commerce">E-Commerce</option>
                <option value="UI Redesign">UI Redesign</option>
                <option value="General Web Project">General Web Project</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={4}
              required
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Sample client request text..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Template
            </button>
          </form>
        )}

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      <Sparkles className="h-3 w-3" />
                      {tpl.projectType}
                    </span>
                    {!tpl.isSystem && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(tpl.id)}
                        aria-label={`Delete ${tpl.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                    {tpl.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </p>
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    &ldquo;{tpl.sourceText}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUseTemplate(tpl)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600"
                >
                  Use Template in Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
