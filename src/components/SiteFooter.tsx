import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-slate-900 dark:text-white"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold">BriefReady</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Evidence-grounded, zero-hallucination project brief review for
              agencies, freelancers, and product teams.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/workspace" className="hover:text-blue-600">
                  Live Workspace
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-blue-600">
                  Brief Templates
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-600">
                  Project Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Architecture
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About BriefReady
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-blue-600">
                  2-Pass Verification
                </Link>
              </li>
              <li>
                <Link href="/#presets" className="hover:text-blue-600">
                  Sample Presets
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/register" className="hover:text-blue-600">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-blue-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-blue-600">
                  Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© 2026 BriefReady. Built with Next.js &amp; Deterministic Verification.</p>
          <p>Every confirmed fact is cited verbatim from the client request.</p>
        </div>
      </div>
    </footer>
  );
}
