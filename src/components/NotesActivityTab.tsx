"use client";

import { useState } from "react";
import { Activity, Lock, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";

export interface BriefNoteItem {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface BriefEventItem {
  id: string;
  eventType: string;
  message: string;
  createdAt: string;
}

interface NotesActivityTabProps {
  briefId: string;
  notes: BriefNoteItem[];
  events: BriefEventItem[];
  onNoteAdded: (note: BriefNoteItem) => void;
  onNoteDeleted: (noteId: string) => void;
}

export function NotesActivityTab({
  briefId,
  notes,
  events,
  onNoteAdded,
  onNoteDeleted,
}: NotesActivityTabProps) {
  const { toast } = useApp();
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/briefs/${briefId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (res.ok) {
        const data = (await res.json()) as { note: BriefNoteItem };
        onNoteAdded(data.note);
        setContent("");
        toast("Internal note added", "success");
      } else {
        toast("Failed to add note", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const res = await fetch(
      `/api/briefs/${briefId}/notes?noteId=${encodeURIComponent(noteId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      onNoteDeleted(noteId);
      toast("Note deleted", "info");
    }
  };

  return (
    <div className="space-y-6">
      {/* Private Internal Notes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <Lock className="h-4 w-4 text-amber-500" />
            Internal Agency Notes
          </h3>
          <span className="text-[11px] text-slate-400">
            Private — never shown on client portal
          </span>
        </div>

        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add a private discovery note, pricing reminder, or risk..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>

        {notes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-800">
            No internal notes yet.
          </p>
        ) : (
          <div className="space-y-2">
            {notes.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div>
                  <p className="text-slate-800 dark:text-slate-200">
                    {n.content}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {n.authorName} ·{" "}
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(n.id)}
                  aria-label="Delete note"
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Log */}
      <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
          <Activity className="h-4 w-4 text-blue-600" />
          Activity Audit Log
        </h3>

        {events.length === 0 ? (
          <p className="text-xs text-slate-400">No recorded events yet.</p>
        ) : (
          <ul className="space-y-2">
            {events.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950/60"
              >
                <span className="text-slate-700 dark:text-slate-300">
                  {ev.message}
                </span>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {new Date(ev.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
