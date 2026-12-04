"use client";

import React from "react";
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from "lucide-react";
import { getChapter } from "@/lib/codecafe/levels";
import { CHAPTER_LESSONS } from "@/lib/codecafe/lessons";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { SparkAsterisk } from "./CafeArtwork";

export function ChapterLessonView() {
  const activeChapterId = useCafeStore((s) => s.activeChapterId);
  const setView = useCafeStore((s) => s.setView);
  const completeLessonAndStart = useCafeStore((s) => s.completeLessonAndStart);

  const chapter = getChapter(activeChapterId);
  const lesson = CHAPTER_LESSONS[activeChapterId];

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Top Bar */}
      <header className="px-6 md:px-10 py-4 border-b-2 border-[var(--ink)]/10 flex items-center justify-between">
        <button
          onClick={() => setView("landing")}
          className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
        >
          <SparkAsterisk className="w-6 h-6 text-[var(--accent)]" />
          <span className="font-display text-xl font-extrabold">CodeCafe</span>
        </button>

        <button
          onClick={() => setView("menu")}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--ink)]/25 bg-[var(--panel)] hover:bg-[var(--peach)] text-xs font-bold cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Menu Board</span>
        </button>
      </header>

      {/* Lesson Card */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 py-8 md:py-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--peach)] text-[var(--ink)] text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
            Chapter {chapter.number} Lesson · {chapter.concept}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--ink)] leading-tight">
            {lesson.headline}
          </h1>
          <p className="text-lg text-[var(--cocoa)] font-medium leading-relaxed">
            {lesson.analogy}
          </p>
        </div>

        {/* Annotated Example Card */}
        <section className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] p-5 sm:p-6 shadow-[6px_6px_0_#2E2118] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
              {lesson.exampleTitle}
            </h2>
            <span className="text-xs font-code font-bold text-[var(--cocoa)]">
              Read top to bottom
            </span>
          </div>

          <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg)] p-4 space-y-2.5">
            {lesson.exampleLines.map((row, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--milk)] border border-[var(--ink)]/10"
              >
                <div className="flex items-center gap-3 font-code text-sm sm:text-base font-bold text-[var(--ink)]">
                  <span className="text-xs text-[var(--cocoa)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="whitespace-pre">{row.code}</span>
                </div>
                <span className="text-xs sm:text-sm font-hand font-bold text-[var(--accent)] bg-[var(--peach)]/45 px-2.5 py-0.5 rounded-full self-start sm:self-auto">
                  ← {row.callout}
                </span>
              </div>
            ))}
          </div>

          {/* Key Takeaways */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-code uppercase tracking-wider font-bold text-[var(--cocoa)]">
              3 things to remember
            </div>
            <ul className="space-y-1.5">
              {lesson.keyPoints.map((pt, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm font-semibold text-[var(--ink)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[var(--leaf)] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How to Play Callout + CTA */}
        <section className="rounded-[22px] border-2 border-dashed border-[var(--accent)] bg-[var(--milk)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-code uppercase tracking-wider font-bold text-[var(--accent)]">
              What you&apos;ll do next
            </div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              {lesson.howToPlay}
            </p>
          </div>

          <button
            onClick={() => completeLessonAndStart(activeChapterId)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] active:translate-y-0.5 transition-all shrink-0 cursor-pointer"
          >
            <span>Got it — start the orders!</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      </main>
    </div>
  );
}
