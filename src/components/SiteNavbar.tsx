"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { BrandPalette, useApp } from "./AppProvider";
import { WalkthroughModal } from "./WalkthroughModal";

const PALETTE_SWATCHES: Array<{
  id: BrandPalette;
  label: string;
  dot: string;
}> = [
  { id: "ocean", label: "Oceanic Indigo", dot: "bg-blue-600" },
  { id: "emerald", label: "Emerald Slate", dot: "bg-emerald-600" },
  { id: "violet", label: "Royal Violet", dot: "bg-violet-600" },
  { id: "amber", label: "Amber Graphite", dot: "bg-amber-600" },
];

export function SiteNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authLoading,
    logout,
    theme,
    toggleTheme,
    palette,
    setPalette,
    openCommandPalette,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/#features", label: "Features" },
    { href: "/about", label: "About" },
    { href: "/templates", label: "Templates" },
    { href: "/workspace", label: "Workspace" },
  ];

  const isActive = (href: string) => {
    if (href === "/#features") return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85 print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 dark:text-white"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight">BriefReady</span>
            <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 sm:inline-block">
              v2.0
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(link.href)
                  ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive("/dashboard")
                    ? "brand-soft-badge"
                    : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
              <Link
                href="/analytics"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive("/analytics")
                    ? "brand-soft-badge"
                    : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                }`}
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Analytics
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg brand-soft-badge px-2.5 py-1.5 text-xs font-semibold transition hover:brightness-95"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Walkthrough</span>
          </button>

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command palette"
            className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Quick Jump</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 shadow-2xs dark:bg-slate-800">
              Ctrl K
            </kbd>
          </button>

          <div
            className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1 lg:flex dark:border-slate-800 dark:bg-slate-900"
            role="group"
            aria-label="Accent color theme"
          >
            {PALETTE_SWATCHES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPalette(s.id)}
                title={s.label}
                aria-label={`Switch theme to ${s.label}`}
                className={`h-4 w-4 rounded-full transition ${s.dot} ${
                  palette === s.id
                    ? "ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-900"
                    : "opacity-55 hover:opacity-100"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {!authLoading && user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <UserIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <Settings className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            </div>
          ) : !authLoading ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                Get Started
              </Link>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-slate-800 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/40"
                >
                  Dashboard
                </Link>
                <Link
                  href="/analytics"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Analytics
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Settings ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <WalkthroughModal isOpen={tourOpen} onClose={() => setTourOpen(false)} />
    </header>
  );
}
