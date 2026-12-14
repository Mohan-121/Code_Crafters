import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const CreateTemplateSchema = z.object({
  title: z.string().trim().min(2).max(100),
  projectType: z.string().trim().min(2).max(60),
  description: z.string().trim().min(4).max(240),
  sourceText: z.string().trim().min(10).max(15000),
});

export async function GET() {
  const user = await getSessionUser();
  const db = getDb();

  const rows = user
    ? (db
        .prepare(
          `SELECT id, user_id, title, project_type, description, source_text, is_system, created_at
           FROM templates
           WHERE is_system = 1 OR user_id = ?
           ORDER BY is_system DESC, created_at DESC`
        )
        .all(user.id) as Array<{
        id: string;
        user_id: string | null;
        title: string;
        project_type: string;
        description: string;
        source_text: string;
        is_system: number;
        created_at: string;
      }>)
    : (db
        .prepare(
          `SELECT id, user_id, title, project_type, description, source_text, is_system, created_at
           FROM templates
           WHERE is_system = 1
           ORDER BY created_at DESC`
        )
        .all() as Array<{
        id: string;
        user_id: string | null;
        title: string;
        project_type: string;
        description: string;
        source_text: string;
        is_system: number;
        created_at: string;
      }>);

  return NextResponse.json({
    templates: rows.map((r) => ({
      id: r.id,
      title: r.title,
      projectType: r.project_type,
      description: r.description,
      sourceText: r.source_text,
      isSystem: Boolean(r.is_system),
      createdAt: r.created_at,
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid template data." },
        { status: 400 }
      );
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const db = getDb();

    db.prepare(
      `INSERT INTO templates (id, user_id, title, project_type, description, source_text, is_system, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    ).run(
      id,
      user.id,
      parsed.data.title,
      parsed.data.projectType,
      parsed.data.description,
      parsed.data.sourceText,
      now
    );

    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save template." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing template id." }, { status: 400 });
  }

  const db = getDb();
  const res = db
    .prepare("DELETE FROM templates WHERE id = ? AND user_id = ? AND is_system = 0")
    .run(id, user.id);

  if (res.changes === 0) {
    return NextResponse.json(
      { error: "Template not found or cannot be deleted." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
