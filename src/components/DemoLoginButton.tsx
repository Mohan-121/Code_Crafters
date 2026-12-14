"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useApp } from "./AppProvider";

interface DemoLoginButtonProps {
  label?: string;
  className?: string;
}

export function DemoLoginButton({
  label = "Try Demo Agency (1-Click)",
  className = "",
}: DemoLoginButtonProps) {
  const router = useRouter();
  const { setUser, toast } = useApp();
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        toast("Could not start demo session", "error");
        return;
      }
      const data = await res.json();
      setUser(data.user);
      toast("Signed into Demo Agency (PixelCraft Studio)", "success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast("Network error starting demo", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDemoLogin}
      disabled={loading}
      className={
        className ||
        "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
      }
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      )}
      {loading ? "Loading Demo Workspace..." : label}
    </button>
  );
}
