"use client";

import React, { useState } from "react";
import { ArrowRight, BookOpen, Check, RotateCcw } from "lucide-react";
import { CHAPTERS, getChapter } from "@/lib/codecafe/levels";
import { CHAPTER_QUIZZES } from "@/lib/codecafe/lessons";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { SparkAsterisk } from "./CafeArtwork";

export function ChapterQuizView() {
  const activeChapterId = useCafeStore((s) => s.activeChapterId);
  const setView = useCafeStore((s) => s.setView);
  const openLesson = useCafeStore((s) => s.openLesson);
  const markQuizPassed = useCafeStore((s) => s.markQuizPassed);

  const chapter = getChapter(activeChapterId);
  const quiz = CHAPTER_QUIZZES[activeChapterId];
  const chapterIdx = CHAPTERS.findIndex((c) => c.id === activeChapterId);
  const nextChapter =
    chapterIdx >= 0 && chapterIdx < CHAPTERS.length - 1
      ? CHAPTERS[chapterIdx + 1]
      : null;

  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [passedAll, setPassedAll] = useState(false);

  const question = quiz.questions[qIdx];
  const isAnswered = selected !== null;
  const isCorrect = selected === question.correctIndex;

  function handleNextQuestion() {
    if (qIdx < quiz.questions.length - 1) {
      setQIdx(qIdx + 1);
      setSelected(null);
    } else {
      markQuizPassed(activeChapterId);
      setPassedAll(true);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Header */}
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

      <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-10 flex flex-col justify-center">
        {passedAll ? (
          <div className="rounded-[28px] border-2 border-[var(--ink)] bg-[var(--panel)] p-8 shadow-[8px_8px_0_#2E2118] text-center space-y-5 animate-note-slap">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-[var(--leaf)] text-white flex items-center justify-center">
                <Check className="w-9 h-9 stroke-[3]" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-code uppercase tracking-wider font-bold text-[var(--accent)]">
                Chapter {chapter.number} Complete
              </div>
              <h1 className="font-display text-4xl font-extrabold text-[var(--ink)]">
                Quiz Passed!
              </h1>
              <p className="font-hand text-2xl text-[var(--cocoa)]">
                You&apos;ve got {chapter.title} down cold.
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              {nextChapter ? (
                <button
                  onClick={() => openLesson(nextChapter.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] cursor-pointer"
                >
                  <span>
                    Next Lesson: Ch. {nextChapter.number} · {nextChapter.title}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => setView("menu")}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] cursor-pointer"
                >
                  <span>You Finished CodeCafe! View Menu Board</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-[28px] border-2 border-[var(--ink)] bg-[var(--panel)] p-6 sm:p-8 shadow-[8px_8px_0_#2E2118] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-code uppercase tracking-wider font-bold text-[var(--accent)]">
                  {quiz.title}
                </div>
                <p className="text-xs text-[var(--cocoa)] font-semibold">
                  {quiz.subtitle}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--ink)]/20 text-xs font-code font-bold">
                Question {qIdx + 1} of {quiz.questions.length}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] leading-snug">
              {question.prompt}
            </h2>

            {question.codeSnippet && (
              <pre className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg)] p-4 font-code text-base font-bold text-[var(--ink)] overflow-x-auto">
                {question.codeSnippet}
              </pre>
            )}

            <div className="space-y-2.5">
              {question.options.map((opt, idx) => {
                const picked = selected === idx;
                const right = idx === question.correctIndex;
                let style =
                  "bg-[var(--bg)] border-[var(--ink)] hover:bg-[var(--peach)]";
                if (isAnswered) {
                  if (picked && right) {
                    style =
                      "bg-[var(--leaf)]/20 border-[var(--leaf)] text-[var(--ink)]";
                  } else if (picked && !right) {
                    style =
                      "bg-[var(--peach)] border-[var(--accent)] text-[var(--ink)]";
                  } else {
                    style = "bg-[var(--bg)]/60 border-[var(--ink)]/25 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered && isCorrect}
                    onClick={() => setSelected(idx)}
                    className={`w-full text-left px-5 py-3.5 rounded-2xl border-2 font-code text-sm sm:text-base font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${style}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && picked && right && (
                      <Check className="w-5 h-5 text-[var(--leaf)] stroke-[3] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`rounded-2xl p-4 border-2 space-y-2 ${
                  isCorrect
                    ? "bg-[var(--leaf)]/15 border-[var(--leaf)]"
                    : "bg-[var(--peach)]/70 border-[var(--accent)]"
                }`}
              >
                <div className="font-display text-sm font-extrabold text-[var(--ink)]">
                  {isCorrect ? "Spot on!" : "Not quite — give it another try!"}
                </div>
                <p className="text-sm font-medium text-[var(--ink)]">
                  {question.explanation}
                </p>

                <div className="pt-1 flex justify-end">
                  {isCorrect ? (
                    <button
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-sm shadow-[0_3px_0_#2E2118] cursor-pointer"
                    >
                      <span>
                        {qIdx < quiz.questions.length - 1
                          ? "Next Question"
                          : "Finish Mini-Quiz"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelected(null)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-2 border-[var(--ink)] bg-[var(--bg)] font-bold text-xs cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try again</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
