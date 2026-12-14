import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { buildBriefAnalysis } from "@/lib/brief-engine";
import { getDb, logBriefEvent } from "@/lib/db";
import { createDefaultEstimate } from "@/lib/estimator";
import { createInitialSnapshot } from "@/lib/timeline";

const DEMO_EMAIL = "demo@briefready.app";

export async function POST() {
  try {
    const db = getDb();
    let userRow = db
      .prepare(
        "SELECT id, name, email, role, preferred_tone, preferred_theme, preferred_palette, agency_name, agency_tagline FROM users WHERE email = ?"
      )
      .get(DEMO_EMAIL) as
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

    if (!userRow) {
      const userId = randomUUID();
      const passwordHash = await hashPassword("demo-evaluator-2026");
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, preferred_tone, preferred_theme, preferred_palette, agency_name, agency_tagline, created_at)
         VALUES (?, ?, ?, ?, 'user', 'friendly', 'light', 'ocean', ?, ?, ?)`
      ).run(
        userId,
        "Demo Evaluator",
        DEMO_EMAIL,
        passwordHash,
        "PixelCraft Studio",
        "Zero-Hallucination Product Discovery",
        now
      );

      userRow = {
        id: userId,
        name: "Demo Evaluator",
        email: DEMO_EMAIL,
        role: "user",
        preferred_tone: "friendly",
        preferred_theme: "light",
        preferred_palette: "ocean",
        agency_name: "PixelCraft Studio",
        agency_tagline: "Zero-Hallucination Product Discovery",
      };
    }

    const briefCount = db
      .prepare("SELECT COUNT(*) as cnt FROM briefs WHERE user_id = ?")
      .get(userRow.id) as { cnt: number };

    if (briefCount.cnt === 0) {
      const now = new Date().toISOString();

      const seedBriefs = [
        {
          title: "AuraCare Dental Booking App",
          clientName: "Dr. Priya Nair",
          clientCompany: "AuraCare Clinics",
          targetBudget: "$4,500",
          status: "review",
          shareToken: randomBytes(10).toString("hex"),
          approvedBy: null as string | null,
          approvedAt: null as string | null,
          sourceText:
            "Hi! We want a user-friendly booking web app for our dental clinic with patient login, appointment calendar, and Stripe payments. Hoping to launch in 5 weeks, budget is around $4,500 and we have our brand colors ready.",
          note: "Check whether they need two-way Google Calendar or EHR sync before locking Phase 2 hours.",
        },
        {
          title: "Botanica D2C Skincare Store",
          clientName: "Marcus Vance",
          clientCompany: "Botanica Labs",
          targetBudget: "$7,200",
          status: "ready",
          shareToken: randomBytes(10).toString("hex"),
          approvedBy: "Marcus Vance",
          approvedAt: now,
          sourceText:
            "We are launching an organic skincare brand and need an e-commerce website with 25 products, size variants, customer accounts, discount codes, and Stripe checkout. We will provide all product photos and copy next week, hosting on Vercel, target launch in 6 weeks, budget $7,200, 2 revision rounds.",
          note: "Client approved scope via portal. Ready for kickoff!",
        },
        {
          title: "Hinglish Bakery WhatsApp Thread",
          clientName: "Rohan Mehta",
          clientCompany: "Mehta Bakes",
          targetBudget: "$300",
          status: "draft",
          shareToken: null as string | null,
          approvedBy: null as string | null,
          approvedAt: null as string | null,
          sourceText:
            "Bhai meri bakery ke liye ek achha sa website banana hai jaldi, login aur online payment checkout chahiye kal tak, budget $300 hai.",
          note: "Flagged Timeline vs Complexity & Budget vs Scope conflicts. Send phased MVP option.",
        },
      ];

      for (const item of seedBriefs) {
        const id = randomUUID();
        const analysis = buildBriefAnalysis(item.sourceText);
        const timeline = [createInitialSnapshot(analysis)];
        const estimate = createDefaultEstimate(analysis);

        db.prepare(
          `INSERT INTO briefs (id, user_id, title, project_type, source_text, analysis_json, timeline_json, estimate_json, readiness_score, status, share_token, client_name, client_company, target_budget, approved_by, approved_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          id,
          userRow.id,
          item.title,
          analysis.projectType,
          item.sourceText,
          JSON.stringify(analysis),
          JSON.stringify(timeline),
          JSON.stringify(estimate),
          analysis.readinessScore,
          item.status,
          item.shareToken,
          item.clientName,
          item.clientCompany,
          item.targetBudget,
          item.approvedBy,
          item.approvedAt,
          now,
          now
        );

        db.prepare(
          "INSERT INTO brief_notes (id, brief_id, author_name, content, created_at) VALUES (?, ?, ?, ?, ?)"
        ).run(randomUUID(), id, "Demo Evaluator", item.note, now);

        logBriefEvent(db, id, "created", `Seeded "${item.title}" for evaluation.`);
        if (item.approvedBy) {
          logBriefEvent(
            db,
            id,
            "client_approved",
            `Scope approved by ${item.approvedBy}.`
          );
        }
      }
    }

    const token = await createSessionToken(userRow.id);
    const res = NextResponse.json({
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        preferredTone: userRow.preferred_tone === "formal" ? "formal" : "friendly",
        preferredTheme: userRow.preferred_theme === "dark" ? "dark" : "light",
        preferredPalette: userRow.preferred_palette || "ocean",
        agencyName: userRow.agency_name || "",
        agencyTagline: userRow.agency_tagline || "",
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
      { error: "Failed to start demo session." },
      { status: 500 }
    );
  }
}
