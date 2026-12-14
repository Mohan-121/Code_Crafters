"use client";

import { useState } from "react";
import { MessageSquarePlus, X } from "lucide-react";

interface ReplyMergerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMergeReply: (replyText: string) => void;
}

export function ReplyMergerModal({
  isOpen,
  onClose,
  onMergeReply,
}: ReplyMergerModalProps) {
  const [replyText, setReplyText] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onMergeReply(replyText);
    setReplyText("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reply-merger-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquarePlus
              className="h-5 w-5 text-blue-600"
              aria-hidden="true"
            />
            <h2
              id="reply-merger-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Merge Client Follow-Up Reply
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Paste the client&apos;s reply to your clarifying questions. BriefReady
          will verify new quotes verbatim, resolve{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] dark:bg-slate-800">
            To be confirmed
          </code>{" "}
          fields, and update your Brief Readiness Score.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={5}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder='Example: "We need 5 pages with a contact form and menu, launch by May 20. We will provide copy and photos, budget is $1,500."'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            autoFocus
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-45"
            >
              Verify &amp; Merge Reply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
