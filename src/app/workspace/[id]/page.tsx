import { Suspense } from "react";
import { WorkspaceClient } from "@/components/WorkspaceClient";

async function SavedWorkspaceInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkspaceClient briefId={id} />;
}

export default function SavedWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      }
    >
      <SavedWorkspaceInner params={params} />
    </Suspense>
  );
}
