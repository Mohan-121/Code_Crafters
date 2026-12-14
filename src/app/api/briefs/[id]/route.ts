import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, logBriefEvent } from "@/lib/db";

const UpdateBriefSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  projectType: z.string().trim().max(60).optional(),
  sourceText: z.string().max(20000).optional(),
  analysisJson: z.string().nullable().optional(),
  timelineJson: z.string().nullable().optional(),
  readinessScore: z.number().int().min(0).max(100).optional(),
  status: z.enum(["draft", "review", "ready", "archived"]).optional(),
  clientName: z.string().trim().max(100).optional(),
  clientCompany: z.string().trim().max(100).optional(),
  targetBudget: z.string().trim().max(80).optional(),
  estimateJson: z.string().nullable().optional(),
  shareAction: z.enum(["enable", "disable"]).optional(),
  markResponseMergedId: z.string().optional(),
  logEventMessage: z.string().trim().max(240).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const row = db
    .prepare(
      `SELECT id, user_id, title, project_type, source_text, analysis_json, timeline_json, estimate_json, readiness_score, status, share_token, client_name, client_company, target_budget, approved_by, approved_at, created_at, updated_at
       FROM briefs WHERE id = ? AND user_id = ?`
    )
    .get(id, user.id) as
    | {
        id: string;
        user_id: string;
        title: string;
        project_type: string;
        source_text: string;
        analysis_json: string | null;
        timeline_json: string | null;
        estimate_json: string | null;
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
      }
    | undefined;

  if (!row) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  const responses = db
    .prepare(
      `SELECT id, client_name, answers_json, merged, created_at
       FROM client_responses WHERE brief_id = ? ORDER BY created_at DESC`
    )
    .all(row.id) as Array<{
    id: string;
    client_name: string;
    answers_json: string;
    merged: number;
    created_at: string;
  }>;

  const notes = db
    .prepare(
      `SELECT id, author_name, content, created_at
       FROM brief_notes WHERE brief_id = ? ORDER BY created_at DESC`
    )
    .all(row.id) as Array<{
    id: string;
    author_name: string;
    content: string;
    created_at: string;
  }>;

  const events = db
    .prepare(
      `SELECT id, event_type, message, created_at
       FROM brief_events WHERE brief_id = ? ORDER BY created_at DESC LIMIT 30`
    )
    .all(row.id) as Array<{
    id: string;
    event_type: string;
    message: string;
    created_at: string;
  }>;

  return NextResponse.json({
    brief: {
      id: row.id,
      title: row.title,
      projectType: row.project_type,
      sourceText: row.source_text,
      analysis: row.analysis_json ? JSON.parse(row.analysis_json) : null,
      timeline: row.timeline_json ? JSON.parse(row.timeline_json) : [],
      estimate: row.estimate_json ? JSON.parse(row.estimate_json) : null,
      readinessScore: row.readiness_score,
      status: row.status,
      shareToken: row.share_token,
      clientName: row.client_name,
      clientCompany: row.client_company,
      targetBudget: row.target_budget,
      approvedBy: row.approved_by,
      approvedAt: row.approved_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
    clientResponses: responses.map((r) => ({
      id: r.id,
      clientName: r.client_name,
      answers: JSON.parse(r.answers_json) as Array<{
        question: string;
        answer: string;
      }>,
      merged: Boolean(r.merged),
      createdAt: r.created_at,
    })),
    notes: notes.map((n) => ({
      id: n.id,
      authorName: n.author_name,
      content: n.content,
      createdAt: n.created_at,
    })),
    events: events.map((e) => ({
      id: e.id,
      eventType: e.event_type,
      message: e.message,
      createdAt: e.created_at,
    })),
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const existing = db
    .prepare("SELECT id, share_token, status FROM briefs WHERE id = ? AND user_id = ?")
    .get(id, user.id) as
    | { id: string; share_token: string | null; status: string }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = UpdateBriefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const now = new Date().toISOString();

    let nextShareToken = existing.share_token;
    if (data.shareAction === "enable" && !nextShareToken) {
      nextShareToken = randomBytes(12).toString("hex");
      logBriefEvent(db, id, "portal_shared", "Enabled client clarification & sign-off portal.");
    } else if (data.shareAction === "disable") {
      nextShareToken = null;
      logBriefEvent(db, id, "portal_disabled", "Disabled client portal link.");
    }

    if (data.status && data.status !== existing.status) {
      logBriefEvent(db, id, "status_changed", `Moved status from ${existing.status} to ${data.status}.`);
    }

    if (data.markResponseMergedId) {
      db.prepare(
        "UPDATE client_responses SET merged = 1 WHERE id = ? AND brief_id = ?"
      ).run(data.markResponseMergedId, id);
      logBriefEvent(db, id, "reply_merged", "Merged client portal Q&A responses into brief.");
    } else if (data.logEventMessage) {
      logBriefEvent(db, id, "reply_merged", data.logEventMessage);
    }

    db.prepare(
      `UPDATE briefs
       SET title = COALESCE(?, title),
           project_type = COALESCE(?, project_type),
           source_text = COALESCE(?, source_text),
           analysis_json = CASE WHEN ? = 1 THEN ? ELSE analysis_json END,
           timeline_json = CASE WHEN ? = 1 THEN ? ELSE timeline_json END,
           estimate_json = CASE WHEN ? = 1 THEN ? ELSE estimate_json END,
           readiness_score = COALESCE(?, readiness_score),
           status = COALESCE(?, status),
           client_name = COALESCE(?, client_name),
           client_company = COALESCE(?, client_company),
           target_budget = COALESCE(?, target_budget),
           share_token = ?,
           updated_at = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      data.title ?? null,
      data.projectType ?? null,
      data.sourceText ?? null,
      data.analysisJson !== undefined ? 1 : 0,
      data.analysisJson ?? null,
      data.timelineJson !== undefined ? 1 : 0,
      data.timelineJson ?? null,
      data.estimateJson !== undefined ? 1 : 0,
      data.estimateJson ?? null,
      data.readinessScore ?? null,
      data.status ?? null,
      data.clientName ?? null,
      data.clientCompany ?? null,
      data.targetBudget ?? null,
      nextShareToken,
      now,
      id,
      user.id
    );

    return NextResponse.json({
      ok: true,
      shareToken: nextShareToken,
      updatedAt: now,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update brief." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();
  const result = db
    .prepare("DELETE FROM briefs WHERE id = ? AND user_id = ?")
    .run(id, user.id);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
