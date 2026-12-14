import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, logBriefEvent } from "@/lib/db";

export async function POST(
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
      `SELECT title, project_type, source_text, analysis_json, timeline_json, readiness_score, client_name, client_company, target_budget
       FROM briefs WHERE id = ? AND user_id = ?`
    )
    .get(id, user.id) as
    | {
        title: string;
        project_type: string;
        source_text: string;
        analysis_json: string | null;
        timeline_json: string | null;
        readiness_score: number;
        client_name: string;
        client_company: string;
        target_budget: string;
      }
    | undefined;

  if (!row) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  const newId = randomUUID();
  const now = new Date().toISOString();
  const copyTitle = `${row.title} (Copy)`;

  db.prepare(
    `INSERT INTO briefs (id, user_id, title, project_type, source_text, analysis_json, timeline_json, readiness_score, status, share_token, client_name, client_company, target_budget, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', NULL, ?, ?, ?, ?, ?)`
  ).run(
    newId,
    user.id,
    copyTitle,
    row.project_type,
    row.source_text,
    row.analysis_json,
    row.timeline_json,
    row.readiness_score,
    row.client_name,
    row.client_company,
    row.target_budget,
    now,
    now
  );

  logBriefEvent(db, newId, "created", `Duplicated from "${row.title}".`);

  return NextResponse.json({ id: newId, title: copyTitle }, { status: 201 });
}
