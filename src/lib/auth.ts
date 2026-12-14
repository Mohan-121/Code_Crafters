import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "briefready_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "briefready-local-dev-secret-change-in-prod-2026";
  return new TextEncoder().encode(secret);
}

export type BrandPalette = "ocean" | "emerald" | "violet" | "amber";

export interface SessionUser {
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

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.sub === "string" && payload.sub.length > 0) {
      return { userId: payload.sub };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const verified = await verifySessionToken(token);
    if (!verified) return null;

    const db = getDb();
    const row = db
      .prepare(
        "SELECT id, name, email, role, preferred_tone, preferred_theme, preferred_palette, agency_name, agency_tagline FROM users WHERE id = ?"
      )
      .get(verified.userId) as
      | {
          id: string;
          name: string;
          email: string;
          role: string;
          preferred_tone: string;
          preferred_theme: string;
          preferred_palette: string;
          agency_name: string;
          agency_tagline: string;
        }
      | undefined;

    if (!row) return null;

    const palette: BrandPalette =
      row.preferred_palette === "emerald" ||
      row.preferred_palette === "violet" ||
      row.preferred_palette === "amber"
        ? row.preferred_palette
        : "ocean";

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      preferredTone: row.preferred_tone === "formal" ? "formal" : "friendly",
      preferredTheme: row.preferred_theme === "dark" ? "dark" : "light",
      preferredPalette: palette,
      agencyName: row.agency_name || "",
      agencyTagline: row.agency_tagline || "",
    };
  } catch {
    return null;
  }
}
