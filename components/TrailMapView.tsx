"use client";

import React from "react";
import { ArrowLeft, CheckCircle2, Circle, Play } from "lucide-react";
import { LEVELS, WORLDS } from "@/lib/levels/curriculum";
import { useTraceStore } from "@/lib/store/useTraceStore";
import { FernBloom, SeedlingMark, TopographicBackdrop } from "./UnderstoryIcons";

const ACCENT_STYLES: Record<string, { badge: string; border: string; dot: string }> = {
  saffron: {
    badge: "bg-[var(--saffron-soft)] text-[var(--bark)] border-[var(--saffron)]",
    border: "border-l-[var(--saffron)]",
    dot: "bg-[var(--saffron)]",
  },
  clay: {
    badge: "bg-[var(--clay-soft)] text-[var(--clay)] border-[var(--clay)]",
    border: "border-l-[var(--clay)]",
    dot: "bg-[var(--clay)]",
  },
  moss: {
    badge: "bg-[var(--moss-soft)] text-[var(--moss-deep)] border-[var(--moss)]",
    border: "border-l-[var(--moss)]",
    dot: "bg-[var(--moss)]",
  },
  canopy: {
    badge: "bg-[var(--canopy)] text-[var(--canopy-ink)] border-[var(--canopy)]",
    border: "border-l-[var(--canopy)]",
    dot: "bg-[var(--canopy)]",
  },
};

export function TrailMapView() {
  const setView = useTraceStore((s) => s.setView);
  const selectLevel = useTraceStore((s) => s.selectLevel);
  const completedLevels = useTraceStore((s) => s.completedLevels);

  return (
    <div className="relative min-h-screen flex flex-col">
      <TopographicBackdrop className="pointer-events-none fixed inset-0 w-full h-full opacity-70" />

      <header className="relative z-10 flex items-center justify-between px-6 md:px-10 py-4 border-b border-[var(--ink-line)] bg-[var(--paper)]/90 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setView("landing")}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--bark-soft)] hover:text-[var(--bark)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>
          <div className="h-4 w-px bg-[var(--ink-line)]" />
          <div className="flex items-center gap-2">
            <SeedlingMark className="w-4 h-4 text-[var(--moss)]" />
            <span className="font-display text-lg font-semibold">The Trail</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-code text-[var(--bark-soft)]">
          <span>Field Notebook Progress:</span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--moss-soft)] text-[var(--moss-deep)] font-semibold">
            {completedLevels.length} / {LEVELS.length} inked
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl w-full mx-auto px-6 py-10 space-y-10">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--bark)]">
            Four Worlds of Python Memory
          </h1>
          <p className="font-serif-note text-base sm:text-lg text-[var(--bark-soft)] max-w-2xl">
            Every level is open — jump into any stop along the trail. Completed puzzles
            ink a fern into your field notebook.
          </p>
        </div>

        <div className="space-y-8">
          {WORLDS.map((world) => {
            const worldLevels = LEVELS.filter((l) => l.worldId === world.id);
            const accent = ACCENT_STYLES[world.accent];
            const completedInWorld = worldLevels.filter((l) =>
              completedLevels.includes(l.id)
            ).length;

            return (
              <section
                key={world.id}
                className={`notebook-pane rounded-2xl p-6 border-l-4 ${accent.border} space-y-5`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-[11px] font-code uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${accent.badge}`}
                      >
                        World {world.number}
                      </span>
                      <span className="text-xs text-[var(--bark-soft)] font-code">
                        {world.conceptFocus}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-medium text-[var(--bark)]">
                      {world.title}
                    </h2>
                    <p className="font-serif-note text-sm text-[var(--bark-soft)]">
                      {world.description}
                    </p>
                  </div>

                  <div className="text-xs font-code text-[var(--bark-soft)] shrink-0">
                    {completedInWorld}/{worldLevels.length} complete
                  </div>
                </div>

                {/* Winding trail of level cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {worldLevels.map((level) => {
                    const done = completedLevels.includes(level.id);
                    return (
                      <button
                        key={level.id}
                        onClick={() => selectLevel(level.id)}
                        className={`group text-left rounded-xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          done
                            ? "bg-[var(--paper)] border-[var(--moss)]/50 hover:border-[var(--moss)]"
                            : "bg-[var(--paper)]/60 border-dashed border-[var(--ink-line-strong)] hover:border-solid hover:border-[var(--bark)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-code text-[var(--bark-soft)]">
                              Level {level.order} · {level.concept}
                            </div>
                            <h3 className="font-display text-lg font-medium text-[var(--bark)] group-hover:text-[var(--moss)] transition-colors mt-0.5">
                              {level.title}
                            </h3>
                          </div>
                          {done ? (
                            <FernBloom
                              className="w-7 h-7 text-[var(--moss)] shrink-0"
                              animate={false}
                            />
                          ) : (
                            <Circle className="w-5 h-5 text-[var(--ink-line-strong)] shrink-0 mt-1" />
                          )}
                        </div>

                        <p className="text-xs text-[var(--bark-soft)] leading-relaxed">
                          {level.subtitle}
                        </p>

                        <div className="flex items-center justify-between pt-2 border-t border-[var(--ink-line)] text-xs font-medium">
                          <span className="inline-flex items-center gap-1.5 text-[var(--moss)]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            {done ? "Replay trace" : "Open notebook"}
                          </span>
                          {done && (
                            <span className="inline-flex items-center gap-1 text-[var(--moss-deep)] text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Done
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
