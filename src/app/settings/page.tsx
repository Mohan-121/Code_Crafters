"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { BrandPalette, useApp } from "@/components/AppProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";

export default function SettingsPage() {
  const router = useRouter();
  const { user, authLoading, setUser, setTheme, palette, setPalette, toast } = useApp();

  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [agencyTagline, setAgencyTagline] = useState("");
  const [preferredTone, setPreferredTone] = useState<"friendly" | "formal">("friendly");
  const [preferredTheme, setPreferredTheme] = useState<"light" | "dark">("light");
  const [preferredPalette, setPreferredPalette] = useState<BrandPalette>(palette);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/settings");
      return;
    }
    if (user) {
      Promise.resolve().then(() => {
        setName(user.name);
        setAgencyName(user.agencyName || "");
        setAgencyTagline(user.agencyTagline || "");
        setPreferredTone(user.preferredTone);
        setPreferredTheme(user.preferredTheme);
        setPreferredPalette(user.preferredPalette || "ocean");
      });
    }
  }, [authLoading, user, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          agencyName,
          agencyTagline,
          preferredTone,
          preferredTheme,
          preferredPalette,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update settings.");
        return;
      }

      setUser(data.user);
      setTheme(preferredTheme);
      setPalette(preferredPalette);
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Settings saved successfully.");
      toast("Settings & branding saved", "success");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <SiteNavbar />

      <main id="main-content" className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Account &amp; Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your profile, default client question tone, and appearance.
        </p>

        {notice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="settings-tone"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Default Question Tone
              </label>
              <select
                id="settings-tone"
                value={preferredTone}
                onChange={(e) =>
                  setPreferredTone(e.target.value as "friendly" | "formal")
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="friendly">Friendly &amp; Collaborative</option>
                <option value="formal">Formal &amp; Executive</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="settings-theme"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Appearance Mode
              </label>
              <select
                id="settings-theme"
                value={preferredTheme}
                onChange={(e) =>
                  setPreferredTheme(e.target.value as "light" | "dark")
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="settings-palette"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Brand Color Palette
              </label>
              <select
                id="settings-palette"
                value={preferredPalette}
                onChange={(e) =>
                  setPreferredPalette(e.target.value as BrandPalette)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ocean">Oceanic Indigo</option>
                <option value="emerald">Emerald Slate</option>
                <option value="violet">Royal Violet</option>
                <option value="amber">Amber Graphite</option>
              </select>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              White-Label Agency Branding
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Displayed on your shared Client Clarification &amp; Sign-Off
              Portals.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Agency / Studio Name (e.g., PixelCraft Studio)"
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                value={agencyTagline}
                onChange={(e) => setAgencyTagline(e.target.value)}
                placeholder="Tagline (e.g., Product Design & Engineering)"
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Change Password (Optional)
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 chars)"
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
