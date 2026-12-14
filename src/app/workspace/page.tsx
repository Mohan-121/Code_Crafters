"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { WorkspaceClient } from "@/components/WorkspaceClient";

type TabParam =
  | "triage"
  | "brief"
  | "questions"
  | "blueprint"
  | "milestones"
  | "proposal"
  | "notes";

function WorkspaceInner() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");
  const rawTab = searchParams.get("tab");
  const validTabs: TabParam[] = [
    "triage",
    "brief",
    "questions",
    "blueprint",
    "milestones",
    "proposal",
    "notes",
  ];
  const initialTab = validTabs.includes(rawTab as TabParam)
    ? (rawTab as TabParam)
    : null;

  return <WorkspaceClient initialPresetId={presetId} initialTab={initialTab} />;
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      }
    >
      <WorkspaceInner />
    </Suspense>
  );
}
