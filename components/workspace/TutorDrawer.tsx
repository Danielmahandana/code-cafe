"use client";

import React, { useState } from "react";
import { Loader2, Send, X } from "lucide-react";
import { LevelDef, TraceStep } from "@/lib/types";
import { SeedlingMark } from "@/components/UnderstoryIcons";

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  level: LevelDef;
  code: string;
  activeStep?: TraceStep;
}

export function TutorDrawer({
  open,
  onClose,
  level,
  code,
  activeStep,
}: TutorDrawerProps) {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function askTutor(customQuestion?: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelTitle: level.title,
          levelGoal: level.missionBrief,
          code,
          currentLineNo: activeStep?.lineNo,
          error: activeStep?.error ?? null,
          question: customQuestion ?? question,
        }),
      });
      const data = await res.json();
      setReply(data.reply);
    } catch {
      setReply(
        "I couldn't reach the tutor right now. Try stepping back one line on the trail and checking the Memory pane."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[var(--bark)]/25 backdrop-blur-[1px]">
      <aside className="w-full max-w-md bg-[var(--paper-card)] border-l border-[var(--ink-line-strong)] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--ink-line)] flex items-center justify-between bg-[var(--paper)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--moss-soft)] text-[var(--moss)] flex items-center justify-center">
              <SeedlingMark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--bark)]">
                Seedling Tutor
              </h3>
              <p className="text-[11px] text-[var(--bark-soft)]">
                Automated Socratic guide · Won&apos;t spoil the answer
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--paper-deep)] text-[var(--bark-soft)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl bg-[var(--paper)] border border-[var(--ink-line)] p-4 space-y-2">
            <p className="font-serif-note text-sm text-[var(--bark)] leading-relaxed">
              Stuck on <strong>{level.title}</strong>? I can look at your current
              trace step and ask a guiding question to help you spot what&apos;s
              happening in memory.
            </p>
            <button
              onClick={() => askTutor("Explain why my code failed or isn't passing yet.")}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] text-[var(--paper)] text-xs font-medium cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <SeedlingMark className="w-3.5 h-3.5" />
              )}
              <span>Explain why my code failed</span>
            </button>
          </div>

          {reply && (
            <div className="rounded-xl bg-[var(--paper-deep)]/70 border border-[var(--ink-line)] p-4 space-y-2">
              <div className="text-[10px] font-code uppercase tracking-wider text-[var(--moss-deep)]">
                Seedling&apos;s Note
              </div>
              <div className="font-serif-note text-sm text-[var(--bark)] leading-relaxed whitespace-pre-wrap">
                {reply}
              </div>
            </div>
          )}
        </div>

        {/* Ask input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!question.trim()) return;
            askTutor(question);
            setQuestion("");
          }}
          className="p-4 border-t border-[var(--ink-line)] bg-[var(--paper)] flex items-center gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this line..."
            className="flex-1 px-3.5 py-2 rounded-full border border-[var(--ink-line-strong)] bg-[var(--paper-card)] text-sm focus:outline-none focus:border-[var(--moss)]"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="p-2.5 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] disabled:opacity-45 text-[var(--paper)] cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
