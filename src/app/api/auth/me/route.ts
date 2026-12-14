import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hashPassword, verifyPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";

const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  preferredTone: z.enum(["friendly", "formal"]).optional(),
  preferredTheme: z.enum(["light", "dark"]).optional(),
  preferredPalette: z.enum(["ocean", "emerald", "violet", "amber"]).optional(),
  agencyName: z.string().trim().max(100).optional(),
  agencyTagline: z.string().trim().max(160).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings." },
        { status: 400 }
      );
    }

    const db = getDb();
    const {
      name,
      preferredTone,
      preferredTheme,
      preferredPalette,
      agencyName,
      agencyTagline,
      currentPassword,
      newPassword,
    } = parsed.data;

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to set a new password." },
          { status: 400 }
        );
      }
      const row = db
        .prepare("SELECT password_hash FROM users WHERE id = ?")
        .get(user.id) as { password_hash: string } | undefined;
      if (!row || !(await verifyPassword(currentPassword, row.password_hash))) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      const newHash = await hashPassword(newPassword);
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        newHash,
        user.id
      );
    }

    db.prepare(
      `UPDATE users
       SET name = COALESCE(?, name),
           preferred_tone = COALESCE(?, preferred_tone),
           preferred_theme = COALESCE(?, preferred_theme),
           preferred_palette = COALESCE(?, preferred_palette),
           agency_name = COALESCE(?, agency_name),
           agency_tagline = COALESCE(?, agency_tagline)
       WHERE id = ?`
    ).run(
      name ?? null,
      preferredTone ?? null,
      preferredTheme ?? null,
      preferredPalette ?? null,
      agencyName ?? null,
      agencyTagline ?? null,
      user.id
    );

    const updated = await getSessionUser();
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
