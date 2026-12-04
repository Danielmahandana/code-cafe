"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Compass } from "lucide-react";
import { useTraceStore } from "@/lib/store/useTraceStore";
import { SeedlingMark, TopographicBackdrop } from "./UnderstoryIcons";

const DEMO_STEPS = [
  {
    line: 1,
    fuel: "40",
    prevFuel: null as string | null,
    steps: null as string | null,
    botX: 0,
    caption: "Line 1: Created `fuel` (int) with value 40.",
  },
  {
    line: 2,
    fuel: "80",
    prevFuel: "40",
    steps: null,
    botX: 0,
    caption: "Line 2: `fuel` reassigned from 40 to 80.",
  },
  {
    line: 3,
    fuel: "80",
    prevFuel: null,
    steps: "1",
    botX: 1,
    caption: "Line 3: Entering loop — `step` is 1, rover moves east.",
  },
  {
    line: 3,
    fuel: "80",
    prevFuel: null,
    steps: "2",
    botX: 2,
    caption: "Line 3: Loop iteration 2 — rover glides to tile 2.",
  },
  {
    line: 3,
    fuel: "80",
    prevFuel: null,
    steps: "3",
    botX: 3,
    caption: "Line 3: Loop iteration 3 — charging pad reached!",
  },
];

export function LandingView() {
  const selectLevel = useTraceStore((s) => s.selectLevel);
  const setView = useTraceStore((s) => s.setView);
  const completedLevels = useTraceStore((s) => s.completedLevels);

  const [demoIdx, setDemoIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setDemoIdx((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 1700);
    return () => clearInterval(id);
  }, []);

  const demo = DEMO_STEPS[demoIdx];

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      <TopographicBackdrop className="pointer-events-none absolute inset-0 w-full h-full" />

      {/* Top header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-[var(--ink-line)] bg-[var(--paper)]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[var(--moss)] text-[var(--paper)] flex items-center justify-center">
            <SeedlingMark className="w-4 h-4" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">
            TraceLab
          </span>
          <span className="hidden sm:inline-block text-xs uppercase tracking-widest text-[var(--bark-soft)] border-l border-[var(--ink-line)] pl-2.5 ml-1">
            Field Notebook for Python
          </span>
        </div>

        <button
          onClick={() => setView("trail")}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--bark)] hover:text-[var(--moss)] transition-colors cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>The Trail</span>
          {completedLevels.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--moss-soft)] text-[var(--moss-deep)] font-code">
              {completedLevels.length}/12
            </span>
          )}
        </button>
      </header>

      {/* Main hero */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 md:px-12 py-12">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left column: Thesis */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--ink-line)] bg-[var(--paper-card)] text-xs text-[var(--bark-soft)]">
              <span className="w-2 h-2 rounded-full bg-[var(--moss)]" />
              Real Python in your browser · Zero login · Time-travel stepping
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-[var(--bark)]">
              Learn Python by watching it{" "}
              <span className="italic text-[var(--moss)]">think.</span>
            </h1>

            <p className="font-serif-note text-lg sm:text-xl leading-relaxed text-[var(--bark-soft)] max-w-xl">
              Write real Python to guide a field rover while watching memory boxes,
              reference arrows, and the call stack update line by line — forward and
              backward in time.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => selectLevel("w1-l1")}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] text-[var(--paper)] font-medium text-base shadow-sm transition-colors cursor-pointer"
              >
                <span>Start tracing — no account needed</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setView("trail")}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[var(--ink-line-strong)] bg-[var(--paper-card)] hover:bg-[var(--paper-deep)] text-[var(--bark)] font-medium text-sm transition-colors cursor-pointer"
              >
                Explore all 4 worlds
              </button>
            </div>
          </div>

          {/* Right column: Silent live Run & Trace preview */}
          <div className="lg:col-span-6">
            <div className="notebook-pane rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--ink-line)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-code uppercase tracking-wider text-[var(--bark-soft)]">
                    Live Trace Preview
                  </span>
                </div>
                <span className="text-xs font-code text-[var(--moss)] bg-[var(--moss-soft)] px-2.5 py-0.5 rounded-full">
                  step {demoIdx + 1} of {DEMO_STEPS.length}
                </span>
              </div>

              {/* Mini 3-pane preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mini Code */}
                <div className="rounded-xl bg-[var(--paper)] border border-[var(--ink-line)] p-3 font-code text-xs leading-7">
                  <div
                    className={`px-2 rounded ${
                      demo.line === 1 ? "bg-[var(--current-line)] border-l-2 border-[var(--moss)]" : ""
                    }`}
                  >
                    <span className="text-[var(--bark-soft)] mr-2">1</span>
                    fuel = <span className="text-[var(--clay)]">40</span>
                  </div>
                  <div
                    className={`px-2 rounded ${
                      demo.line === 2 ? "bg-[var(--current-line)] border-l-2 border-[var(--moss)]" : ""
                    }`}
                  >
                    <span className="text-[var(--bark-soft)] mr-2">2</span>
                    fuel = <span className="text-[var(--clay)]">80</span>
                  </div>
                  <div
                    className={`px-2 rounded ${
                      demo.line === 3 ? "bg-[var(--current-line)] border-l-2 border-[var(--moss)]" : ""
                    }`}
                  >
                    <span className="text-[var(--bark-soft)] mr-2">3</span>
                    <span className="text-[var(--moss-deep)]">for</span> step{" "}
                    <span className="text-[var(--moss-deep)]">in</span> range(3):
                  </div>
                  <div className="px-2 pl-7 text-[var(--bark-soft)]">
                    move()
                  </div>
                </div>

                {/* Mini Memory */}
                <div className="rounded-xl bg-[var(--paper)] border border-[var(--ink-line)] p-3 space-y-2">
                  <div className="text-[10px] uppercase tracking-widest text-[var(--bark-soft)] font-semibold">
                    Global Frame
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div
                      key={`fuel-${demo.fuel}`}
                      className={`hand-box px-2.5 py-1.5 bg-[var(--paper-card)] ${
                        demo.prevFuel ? "animate-saffron-flash" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--bark-soft)]">
                        <span>fuel</span>
                        <span className="text-[var(--clay)]">int</span>
                      </div>
                      <div className="font-code text-sm flex items-center gap-1.5">
                        {demo.prevFuel && (
                          <span className="line-through text-[var(--bark-soft)] opacity-60">
                            {demo.prevFuel}
                          </span>
                        )}
                        <span className="font-semibold">{demo.fuel}</span>
                      </div>
                    </div>

                    {demo.steps && (
                      <div
                        key={`step-${demo.steps}`}
                        className="hand-box px-2.5 py-1.5 bg-[var(--paper-card)] animate-saffron-flash"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--bark-soft)]">
                          <span>step</span>
                          <span className="text-[var(--clay)]">int</span>
                        </div>
                        <div className="font-code text-sm font-semibold">
                          {demo.steps}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mini Rover Trail */}
              <div className="rounded-xl bg-[var(--paper-deep)] border border-[var(--ink-line)] px-4 py-3 flex items-center justify-between">
                {[0, 1, 2, 3].map((tile) => (
                  <div key={tile} className="flex items-center flex-1 last:flex-none">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all duration-300 ${
                        demo.botX === tile
                          ? "bg-[var(--moss)] text-[var(--paper)] border-[var(--moss-deep)] scale-105"
                          : tile === 3
                          ? "bg-[var(--saffron-soft)] border-[var(--saffron)] text-[var(--bark)]"
                          : "bg-[var(--paper-card)] border-[var(--ink-line)] text-[var(--bark-soft)]"
                      }`}
                    >
                      {demo.botX === tile ? (
                        <span className="font-code text-xs font-bold">BOT</span>
                      ) : tile === 3 ? (
                        <span className="font-code text-[10px]">PAD</span>
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-line-strong)]" />
                      )}
                    </div>
                    {tile < 3 && (
                      <div className="flex-1 border-t-2 border-dashed border-[var(--ink-line-strong)] mx-2" />
                    )}
                  </div>
                ))}
              </div>

              {/* Seedling narration */}
              <div className="flex items-center gap-2.5 pt-1 text-sm font-serif-note italic text-[var(--bark)]">
                <SeedlingMark className="w-4 h-4 text-[var(--moss)] shrink-0" />
                <span>{demo.caption}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
