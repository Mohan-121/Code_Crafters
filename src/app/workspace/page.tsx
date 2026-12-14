"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { WorkspaceClient } from "@/components/WorkspaceClient";

function WorkspaceInner() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");
  return <WorkspaceClient initialPresetId={presetId} />;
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
