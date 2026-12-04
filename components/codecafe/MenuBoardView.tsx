"use client";

import React from "react";
import { ArrowLeft, BookOpenCheck, Check, ClipboardCheck, Play } from "lucide-react";
import { CAFE_LEVELS, CHAPTERS } from "@/lib/codecafe/levels";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { SparkAsterisk } from "./CafeArtwork";

const MODE_LABELS: Record<string, string> = {
  watch: "1 · Watch & Step",
  tweak: "2 · Tweak One Value",
  "type-blank": "2 · ✍️ Type One Value",
  "fill-blank": "3 · Fill the Blank",
  write: "4 · ✍️ Write Code Yourself",
};

export function MenuBoardView() {
  const setView = useCafeStore((s) => s.setView);
  const openLevel = useCafeStore((s) => s.openLevel);
  const openLesson = useCafeStore((s) => s.openLesson);
  const openQuiz = useCafeStore((s) => s.openQuiz);
  const completedIds = useCafeStore((s) => s.completedIds);
  const completedLessons = useCafeStore((s) => s.completedLessons);
  const passedQuizzes = useCafeStore((s) => s.passedQuizzes);

  return (
    <div className="min-h-screen bg-[var(--chalkboard)] text-[var(--bg)] flex flex-col">
      {/* Header */}
      <header className="px-6 md:px-12 py-5 border-b border-white/15 flex items-center justify-between">
        <button
          onClick={() => setView("landing")}
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--peach)] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Front Counter</span>
        </button>

        <div className="flex items-center gap-2">
          <SparkAsterisk className="w-5 h-5 text-[var(--accent)]" />
          <span className="font-display text-xl font-extrabold">Today&apos;s Menu</span>
        </div>

        <div className="text-xs font-code px-3 py-1 rounded-full bg-white/10 text-[var(--peach)]">
          {completedIds.length} / {CAFE_LEVELS.length} served · {passedQuizzes.length}/{CHAPTERS.length} quizzes
        </div>
      </header>

      {/* Chalkboard Menu Grid */}
      <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[var(--bg)]">
            The CodeCafe Menu Board
          </h1>
          <p className="font-hand text-2xl text-[var(--peach)]">
            Each chapter: Quick Lesson → Hands-On Orders → Mini-Quiz
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHAPTERS.map((ch) => {
            const levels = CAFE_LEVELS.filter((l) => l.chapterId === ch.id);
            const lessonDone = completedLessons.includes(ch.id);
            const quizDone = passedQuizzes.includes(ch.id);

            return (
              <section
                key={ch.id}
                className="rounded-[22px] border-2 border-white/20 bg-white/5 p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-2 border-b border-dashed border-white/20 pb-3">
                  <div>
                    <div className="text-xs font-code uppercase tracking-wider text-[var(--accent)] font-bold">
                      Chapter {ch.number} · {ch.concept}
                    </div>
                    <h2 className="font-display text-2xl font-extrabold mt-0.5">
                      {ch.title}
                    </h2>
                  </div>
                  <SparkAsterisk className="w-5 h-5 text-[var(--accent)] shrink-0 mt-1" />
                </div>

                <p className="text-sm text-[var(--peach)]/85">{ch.description}</p>

                <div className="space-y-2 pt-1">
                  {/* Pre-chapter Lesson */}
                  <button
                    onClick={() => openLesson(ch.id)}
                    className="w-full text-left rounded-2xl border border-dashed border-[var(--peach)]/40 bg-[var(--accent)]/12 hover:bg-[var(--accent)]/20 px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpenCheck className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      <div>
                        <div className="text-[10px] font-code uppercase text-[var(--peach)]">
                          Start Here
                        </div>
                        <div className="font-display text-sm font-bold text-white">
                          Chapter {ch.number} Lesson
                        </div>
                      </div>
                    </div>
                    {lessonDone && (
                      <span className="w-6 h-6 rounded-full bg-[var(--leaf)] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {/* Interactive Orders */}
                  {levels.map((lvl) => {
                    const done = completedIds.includes(lvl.id);
                    return (
                      <button
                        key={lvl.id}
                        onClick={() => openLevel(lvl.id)}
                        className="w-full text-left rounded-2xl border border-white/15 bg-white/5 hover:bg-white/12 px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="text-[11px] font-code text-[var(--peach)]">
                            {MODE_LABELS[lvl.mode]}
                          </div>
                          <div className="font-display text-base font-bold text-white">
                            {lvl.order}. {lvl.title}
                          </div>
                        </div>

                        {done ? (
                          <span className="w-7 h-7 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </span>
                        ) : (
                          <span className="w-7 h-7 rounded-full border border-white/30 text-[var(--peach)] flex items-center justify-center shrink-0">
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Post-chapter Mini-Quiz */}
                  <button
                    onClick={() => openQuiz(ch.id)}
                    className="w-full text-left rounded-2xl border border-white/20 bg-white/8 hover:bg-white/15 px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <ClipboardCheck className="w-4 h-4 text-[var(--peach)] shrink-0" />
                      <div>
                        <div className="text-[10px] font-code uppercase text-[var(--peach)]">
                          Chapter Check
                        </div>
                        <div className="font-display text-sm font-bold text-white">
                          Mini-Quiz (2 questions)
                        </div>
                      </div>
                    </div>
                    {quizDone && (
                      <span className="text-[11px] font-code font-bold px-2.5 py-0.5 rounded-full bg-[var(--leaf)] text-white">
                        Passed
                      </span>
                    )}
                  </button>
                </div>
              </section>
            );
          })}
        </div>
        {/* Free Brew Sandbox Banner */}
        <section className="rounded-[22px] border-2 border-dashed border-[var(--accent)] bg-[var(--accent)]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-code uppercase tracking-wider text-[var(--accent)] font-bold">
              Open Shift · Sandbox Mode
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              Free Brew Sandbox
            </h2>
            <p className="text-sm text-[var(--peach)]/90">
              Write any Python you want — invent custom drinks, print receipts, and test your own loops &amp; recipe cards.
            </p>
          </div>
          <button
            onClick={() => openLevel("free-brew")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-sm shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Free Brew</span>
          </button>
        </section>
      </main>
    </div>
  );
}
