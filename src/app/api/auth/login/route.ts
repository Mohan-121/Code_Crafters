import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login data." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;
    const db = getDb();

    const row = db
      .prepare(
        "SELECT id, name, email, password_hash, role, preferred_tone, preferred_theme FROM users WHERE email = ?"
      )
      .get(email) as
      | {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          preferred_tone: string;
          preferred_theme: string;
        }
      | undefined;

    if (!row) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, row.password_hash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(row.id);
    const res = NextResponse.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        preferredTone: row.preferred_tone === "formal" ? "formal" : "friendly",
        preferredTheme: row.preferred_theme === "dark" ? "dark" : "light",
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
