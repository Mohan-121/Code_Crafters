import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const NoteSchema = z.object({
  content: z.string().trim().min(1, "Note cannot be empty.").max(2000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const brief = db
    .prepare("SELECT id FROM briefs WHERE id = ? AND user_id = ?")
    .get(id, user.id) as { id: string } | undefined;

  if (!brief) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = NoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid note." },
      { status: 400 }
    );
  }

  const noteId = randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO brief_notes (id, brief_id, author_name, content, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(noteId, id, user.name, parsed.data.content, now);

  return NextResponse.json(
    {
      note: {
        id: noteId,
        authorName: user.name,
        content: parsed.data.content,
        createdAt: now,
      },
    },
    { status: 201 }
  );
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const noteId = searchParams.get("noteId");
  if (!noteId) {
    return NextResponse.json({ error: "Missing noteId." }, { status: 400 });
  }

  const db = getDb();
  const brief = db
    .prepare("SELECT id FROM briefs WHERE id = ? AND user_id = ?")
    .get(id, user.id) as { id: string } | undefined;
  if (!brief) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  db.prepare("DELETE FROM brief_notes WHERE id = ? AND brief_id = ?").run(
    noteId,
    id
  );
  return NextResponse.json({ ok: true });
}
