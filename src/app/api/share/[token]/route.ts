import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, logBriefEvent } from "@/lib/db";
import { BriefAnalysisResult } from "@/lib/types";

const SubmitResponseSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("answers"),
    clientName: z.string().trim().min(1, "Please enter your name.").max(80),
    answers: z
      .array(
        z.object({
          question: z.string().min(1),
          answer: z.string().trim().min(1, "Please provide an answer."),
        })
      )
      .min(1),
  }),
  z.object({
    action: z.literal("approve"),
    clientName: z.string().trim().min(1, "Please enter your name to approve.").max(80),
  }),
]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const db = getDb();

  const row = db
    .prepare(
      `SELECT b.id, b.title, b.project_type, b.analysis_json, b.readiness_score, b.client_company, b.approved_by, b.approved_at,
              u.agency_name, u.agency_tagline, u.preferred_palette
       FROM briefs b
       JOIN users u ON b.user_id = u.id
       WHERE b.share_token = ?`
    )
    .get(token) as
    | {
        id: string;
        title: string;
        project_type: string;
        analysis_json: string | null;
        readiness_score: number;
        client_company: string;
        approved_by: string | null;
        approved_at: string | null;
        agency_name: string;
        agency_tagline: string;
        preferred_palette: string;
      }
    | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "This share link is invalid or has been disabled." },
      { status: 404 }
    );
  }

  const analysis = row.analysis_json
    ? (JSON.parse(row.analysis_json) as BriefAnalysisResult)
    : null;

  const questions = (analysis?.missing ?? []).map((q) => ({
    id: q.id,
    title: q.title,
    risk: q.risk,
    whyItMatters: q.whyItMatters,
    question: q.questionFriendly,
  }));

  const confirmedSummary = (analysis?.briefFields ?? [])
    .filter((f) => f.status === "confirmed")
    .map((f) => ({ label: f.label, value: f.value }));

  const deliverables = (analysis?.checklist ?? [])
    .filter((c) => c.checked)
    .map((c) => c.text);

  return NextResponse.json({
    title: row.title,
    projectType: row.project_type,
    clientCompany: row.client_company,
    readinessScore: row.readiness_score,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    agencyName: row.agency_name || "",
    agencyTagline: row.agency_tagline || "",
    palette: row.preferred_palette || "ocean",
    questions,
    confirmedSummary,
    deliverables,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const db = getDb();

  const row = db
    .prepare("SELECT id FROM briefs WHERE share_token = ?")
    .get(token) as { id: string } | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "This share link is invalid or has been disabled." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    // Backward-compatible default if action is omitted
    const normalized = body && !body.action ? { ...body, action: "answers" } : body;
    const parsed = SubmitResponseSchema.safeParse(normalized);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    if (parsed.data.action === "approve") {
      db.prepare(
        `UPDATE briefs SET approved_by = ?, approved_at = ?, status = 'ready', updated_at = ? WHERE id = ?`
      ).run(parsed.data.clientName, now, now, row.id);
      logBriefEvent(
        db,
        row.id,
        "client_approved",
        `Scope approved by ${parsed.data.clientName}.`
      );
      return NextResponse.json({
        ok: true,
        approvedBy: parsed.data.clientName,
        approvedAt: now,
      });
    }

    const id = randomUUID();
    db.prepare(
      `INSERT INTO client_responses (id, brief_id, client_name, answers_json, merged, created_at)
       VALUES (?, ?, ?, ?, 0, ?)`
    ).run(
      id,
      row.id,
      parsed.data.clientName,
      JSON.stringify(parsed.data.answers),
      now
    );

    logBriefEvent(
      db,
      row.id,
      "client_replied",
      `${parsed.data.clientName} submitted ${parsed.data.answers.length} portal answer(s).`
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit responses." },
      { status: 500 }
    );
  }
}
