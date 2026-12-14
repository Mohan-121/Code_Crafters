import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 hero-mesh px-4 text-center dark:bg-slate-950">
      <div className="glass-card max-w-md rounded-2xl border border-slate-200 p-8 dark:border-slate-800">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-white">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-slate-400">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The brief or route you requested doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          >
            Back to Home
          </Link>
          <Link
            href="/workspace"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Open Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
