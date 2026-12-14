import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const CreateBriefSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  projectType: z.string().trim().max(60).optional(),
  sourceText: z.string().max(20000).default(""),
  analysisJson: z.string().nullable().optional(),
  timelineJson: z.string().nullable().optional(),
  readinessScore: z.number().int().min(0).max(100).optional(),
  status: z.enum(["draft", "review", "ready", "archived"]).optional(),
});

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const status = searchParams.get("status") ?? "all";
  const projectType = searchParams.get("projectType") ?? "all";

  const rows = db
    .prepare(
      `SELECT id, title, project_type, source_text, readiness_score, status, share_token, client_name, client_company, target_budget, approved_by, approved_at, created_at, updated_at
       FROM briefs
       WHERE user_id = ?
       ORDER BY updated_at DESC`
    )
    .all(user.id) as Array<{
    id: string;
    title: string;
    project_type: string;
    source_text: string;
    readiness_score: number;
    status: string;
    share_token: string | null;
    client_name: string;
    client_company: string;
    target_budget: string;
    approved_by: string | null;
    approved_at: string | null;
    created_at: string;
    updated_at: string;
  }>;

  const filtered = rows.filter((row) => {
    if (status !== "all" && row.status !== status) return false;
    if (projectType !== "all" && row.project_type !== projectType) return false;
    if (
      query &&
      !row.title.toLowerCase().includes(query) &&
      !row.source_text.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  const stats = {
    total: rows.length,
    avgReadiness:
      rows.length > 0
        ? Math.round(
            rows.reduce((acc, r) => acc + r.readiness_score, 0) / rows.length
          )
        : 0,
    readyCount: rows.filter((r) => r.readiness_score >= 75 || r.status === "ready")
      .length,
    sharedCount: rows.filter((r) => Boolean(r.share_token)).length,
  };

  return NextResponse.json({
    briefs: filtered.map((r) => ({
      id: r.id,
      title: r.title,
      projectType: r.project_type,
      excerpt: r.source_text.slice(0, 140),
      readinessScore: r.readiness_score,
      status: r.status,
      shareToken: r.share_token,
      clientName: r.client_name,
      clientCompany: r.client_company,
      targetBudget: r.target_budget,
      approvedBy: r.approved_by,
      approvedAt: r.approved_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
    stats,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateBriefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid brief payload." },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = randomUUID();
    const now = new Date().toISOString();
    const title =
      parsed.data.title ||
      (parsed.data.sourceText.trim()
        ? parsed.data.sourceText.trim().slice(0, 48) +
          (parsed.data.sourceText.trim().length > 48 ? "..." : "")
        : "Untitled Project Brief");

    db.prepare(
      `INSERT INTO briefs (id, user_id, title, project_type, source_text, analysis_json, timeline_json, readiness_score, status, share_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
    ).run(
      id,
      user.id,
      title,
      parsed.data.projectType ?? "General Web Project",
      parsed.data.sourceText,
      parsed.data.analysisJson ?? null,
      parsed.data.timelineJson ?? null,
      parsed.data.readinessScore ?? 0,
      parsed.data.status ?? "draft",
      now,
      now
    );

    return NextResponse.json({ id, title }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create brief." },
      { status: 500 }
    );
  }
}
