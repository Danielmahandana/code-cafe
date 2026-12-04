"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { CoffeeCup, CustomerBlob, SparkAsterisk } from "./CafeArtwork";

const DEMO_FRAMES = [
  {
    line: 1,
    drink: '"latte"',
    sugar: null as string | null,
    served: false,
    caption: 'Python saved "latte" on a sticky note called drink.',
  },
  {
    line: 2,
    drink: '"latte"',
    sugar: "2",
    served: false,
    caption: "Python saved 2 on a sticky note called sugar.",
  },
  {
    line: 3,
    drink: '"latte"',
    sugar: "2",
    served: true,
    caption: 'Slid a fresh "latte" onto the counter!',
  },
];

export function CafeLandingView() {
  const openLesson = useCafeStore((s) => s.openLesson);
  const setView = useCafeStore((s) => s.setView);
  const completedIds = useCafeStore((s) => s.completedIds);

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIdx((p) => (p + 1) % DEMO_FRAMES.length), 1800);
    return () => clearInterval(id);
  }, []);

  const frame = DEMO_FRAMES[idx];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 md:px-12 py-5">
        <div className="flex items-center gap-2.5">
          <SparkAsterisk className="w-7 h-7 text-[var(--accent)]" />
          <span className="font-display text-2xl font-extrabold tracking-tight text-[var(--ink)]">
            CodeCafe
          </span>
        </div>

        <button
          onClick={() => setView("menu")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-[var(--ink)] bg-[var(--panel)] hover:bg-[var(--peach)] text-sm font-bold transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span>Menu Board</span>
          {completedIds.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--accent)] text-white text-xs">
              {completedIds.length}/8
            </span>
          )}
        </button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6 md:px-12 py-8">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--peach)] text-[var(--ink)] text-xs font-bold uppercase tracking-wider">
              <SparkAsterisk className="w-3.5 h-3.5 text-[var(--accent)]" />
              Zero-to-Code Python · No Jargon
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.02] tracking-tight text-[var(--ink)]">
              Learn Python.
              <br />
              <span className="text-[var(--accent)]">Serve coffee.</span>
            </h1>

            <p className="text-lg sm:text-xl text-[var(--cocoa)] leading-relaxed max-w-lg font-medium">
              Run a tiny coffee stand using real Python. Start by just clicking{" "}
              <strong className="text-[var(--ink)]">Step Next</strong> — no blank
              screens, no intimidating IDE, first function in 20 minutes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => openLesson("sticky-notes")}
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] active:translate-y-0.5 transition-all cursor-pointer"
              >
                <span>Start the shift — no account, no setup</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right: Silent auto-playing Watch-stage demo */}
          <div className="lg:col-span-6">
            <div className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] p-5 shadow-[6px_6px_0_#2E2118] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--cocoa)]">
                  Order Ticket #01 · Watch &amp; Step
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-white text-xs font-bold">
                  Step {idx + 1} / 3
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mini Order Ticket */}
                <div className="rounded-2xl bg-[var(--bg)] border-2 border-[var(--ink)] p-3 font-code text-sm space-y-1.5">
                  <div
                    className={`px-2 py-1 rounded-lg transition-colors ${
                      frame.line === 1 ? "bg-[var(--accent)]/25 font-bold" : ""
                    }`}
                  >
                    <span className="text-[var(--cocoa)] mr-2 text-xs">01</span>
                    drink = <span className="text-[var(--accent)]">&quot;latte&quot;</span>
                  </div>
                  <div
                    className={`px-2 py-1 rounded-lg transition-colors ${
                      frame.line === 2 ? "bg-[var(--accent)]/25 font-bold" : ""
                    }`}
                  >
                    <span className="text-[var(--cocoa)] mr-2 text-xs">02</span>
                    sugar = <span className="text-[var(--leaf)]">2</span>
                  </div>
                  <div
                    className={`px-2 py-1 rounded-lg transition-colors ${
                      frame.line === 3 ? "bg-[var(--accent)]/25 font-bold" : ""
                    }`}
                  >
                    <span className="text-[var(--cocoa)] mr-2 text-xs">03</span>
                    serve(drink)
                  </div>
                </div>

                {/* Mini Counter & Sticky Notes */}
                <div className="rounded-2xl bg-[var(--bg)] border-2 border-[var(--ink)] p-3 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <CustomerBlob className="w-12 h-12" />
                    {frame.served ? (
                      <CoffeeCup label="latte" className="w-11 h-14" />
                    ) : (
                      <span className="font-hand text-lg text-[var(--cocoa)]">
                        &ldquo;One latte!&rdquo;
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <div className="px-2.5 py-1.5 rounded-lg bg-[var(--peach)] border border-[var(--ink)] -rotate-2">
                      <div className="text-[10px] font-bold uppercase text-[var(--cocoa)]">
                        drink
                      </div>
                      <div className="font-hand text-lg font-bold leading-none">
                        {frame.drink}
                      </div>
                    </div>
                    {frame.sugar && (
                      <div className="px-2.5 py-1.5 rounded-lg bg-[var(--milk)] border border-[var(--ink)] rotate-2">
                        <div className="text-[10px] font-bold uppercase text-[var(--cocoa)]">
                          sugar
                        </div>
                        <div className="font-hand text-lg font-bold leading-none">
                          {frame.sugar}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-sm font-bold text-[var(--ink)] bg-[var(--milk)] border border-[var(--ink)]/15 rounded-xl px-3.5 py-2.5">
                {frame.caption}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
