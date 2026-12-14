"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { EvaluatorGuide } from "./EvaluatorGuide";

export type BrandPalette = "ocean" | "emerald" | "violet" | "amber";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  preferredTone: "friendly" | "formal";
  preferredTheme: "light" | "dark";
  preferredPalette: BrandPalette;
  agencyName: string;
  agencyTagline: string;
}

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  palette: BrandPalette;
  setPalette: (palette: BrandPalette) => void;
  toast: (message: string, type?: "success" | "error" | "info") => void;
  openCommandPalette: () => void;
  startGuidedFlow: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);
const THEME_STORAGE_KEY = "briefready_theme";
const PALETTE_STORAGE_KEY = "briefready_palette";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [palette, setPaletteState] = useState<BrandPalette>("ocean");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isGuideActive, setIsGuideActive] = useState(false);

  const toast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const applyTheme = useCallback((nextTheme: "light" | "dark") => {
    setThemeState(nextTheme);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore
    }
  }, []);

  const applyPalette = useCallback(
    (nextPalette: BrandPalette, persistRemote = false) => {
      setPaletteState(nextPalette);
      if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-palette", nextPalette);
      }
      try {
        localStorage.setItem(PALETTE_STORAGE_KEY, nextPalette);
      } catch {
        // ignore
      }
      if (persistRemote && user) {
        fetch("/api/auth/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferredPalette: nextPalette }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUser | null };
        setUser(data.user);
        if (data.user?.preferredTheme) {
          applyTheme(data.user.preferredTheme);
        }
        if (data.user?.preferredPalette) {
          applyPalette(data.user.preferredPalette, false);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [applyTheme, applyPalette]);

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "dark" || saved === "light") {
          applyTheme(saved);
        }
        const savedPalette = localStorage.getItem(PALETTE_STORAGE_KEY);
        if (
          savedPalette === "ocean" ||
          savedPalette === "emerald" ||
          savedPalette === "violet" ||
          savedPalette === "amber"
        ) {
          applyPalette(savedPalette, false);
        }
      } catch {
        // ignore
      }
      void refreshUser();
    });
  }, [applyTheme, applyPalette, refreshUser]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    if (user) {
      fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredTheme: next }),
      }).catch(() => {});
    }
  }, [applyTheme, theme, user]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        setUser,
        refreshUser,
        logout,
        theme,
        toggleTheme,
        setTheme: applyTheme,
        palette,
        setPalette: (p) => applyPalette(p, true),
        toast,
        openCommandPalette: () => setPaletteOpen(true),
        startGuidedFlow: () => setIsGuideActive(true),
      }}
    >
      {children}

      <EvaluatorGuide
        isGuideActive={isGuideActive}
        setIsGuideActive={setIsGuideActive}
        setUser={setUser}
        toast={toast}
      />

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        isAuthenticated={Boolean(user)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 print:hidden"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
              item.type === "success"
                ? "border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-200"
                : item.type === "error"
                ? "border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-800 dark:bg-rose-950/95 dark:text-rose-200"
                : "border-slate-200 bg-white/95 text-slate-800 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              {item.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : item.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-blue-600" />
              )}
              <span>{item.message}</span>
            </span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== item.id))
              }
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
