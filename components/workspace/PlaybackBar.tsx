"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { PlaybackSpeed, TraceStep } from "@/lib/types";
import { narrateStep } from "@/lib/tutor/narrator";
import { useTraceStore } from "@/lib/store/useTraceStore";

interface PlaybackBarProps {
  trace: TraceStep[];
  codeLines: string[];
}

const SPEEDS: Array<{ id: PlaybackSpeed; label: string }> = [
  { id: "stroll", label: "stroll" },
  { id: "walk", label: "walk" },
  { id: "run", label: "run" },
];

export function PlaybackBar({ trace, codeLines }: PlaybackBarProps) {
  const currentStep = useTraceStore((s) => s.currentStep);
  const setCurrentStep = useTraceStore((s) => s.setCurrentStep);
  const stepForward = useTraceStore((s) => s.stepForward);
  const stepBack = useTraceStore((s) => s.stepBack);
  const isPlaying = useTraceStore((s) => s.isPlaying);
  const setIsPlaying = useTraceStore((s) => s.setIsPlaying);
  const playbackSpeed = useTraceStore((s) => s.playbackSpeed);
  const setPlaybackSpeed = useTraceStore((s) => s.setPlaybackSpeed);

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const total = trace.length;
  const disabled = total === 0;

  const hoverTooltip =
    hoverIdx !== null && trace[hoverIdx]
      ? narrateStep(trace[hoverIdx], trace[hoverIdx - 1], codeLines)
      : null;

  return (
    <footer className="notebook-pane rounded-2xl px-4 py-3 space-y-2.5">
      {/* Hover preview tooltip */}
      {hoverTooltip && (
        <div className="text-xs font-serif-note italic text-[var(--bark-soft)] truncate">
          Preview step {hoverIdx! + 1}: {hoverTooltip}
        </div>
      )}

      {/* Topographic dotted trail scrubber */}
      <div className="relative flex items-center gap-3">
        <div className="relative flex-1 flex items-center h-6">
          <div className="w-full border-t-2 border-dotted border-[var(--ink-line-strong)]" />
          {total > 0 && total <= 40 && (
            <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-1">
              {trace.map((step, i) => {
                const isActive = i === currentStep;
                const isPast = i < currentStep;
                const isErr = Boolean(step.error);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStep(i);
                    }}
                    onMouseEnter={() => setHoverIdx(i)}
                    onMouseLeave={() => setHoverIdx(null)}
                    aria-label={`Step ${i + 1}`}
                    className={`pointer-events-auto rounded-full transition-all cursor-pointer ${
                      isActive
                        ? "w-3.5 h-3.5 bg-[var(--moss)] ring-4 ring-[var(--moss-soft)]"
                        : isErr
                        ? "w-2.5 h-2.5 bg-[var(--clay)]"
                        : isPast
                        ? "w-2 h-2 bg-[var(--moss)]/65 hover:scale-125"
                        : "w-2 h-2 bg-[var(--ink-line-strong)] hover:scale-125"
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Range input overlay for smooth scrubbing (especially >40 steps) */}
          {total > 40 && (
            <input
              type="range"
              min={0}
              max={Math.max(0, total - 1)}
              value={currentStep}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentStep(Number(e.target.value));
              }}
              className="absolute inset-0 w-full accent-[var(--moss)] cursor-pointer"
              aria-label="Trace timeline"
            />
          )}
        </div>

        <span className="text-xs font-code text-[var(--bark-soft)] shrink-0 min-w-[92px] text-right">
          {total > 0 ? `step ${currentStep + 1} of ${total}` : "no trace yet"}
        </span>
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Transport buttons: Back gets equal visual weight to Next */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep(0);
            }}
            disabled={disabled || currentStep === 0}
            title="First step"
            className="p-2 rounded-lg border border-[var(--ink-line)] bg-[var(--paper)] hover:bg-[var(--paper-deep)] disabled:opacity-40 cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={stepBack}
            disabled={disabled || currentStep === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--ink-line-strong)] bg-[var(--paper)] hover:bg-[var(--paper-deep)] disabled:opacity-40 text-xs font-medium cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            onClick={() => {
              if (currentStep >= total - 1) setCurrentStep(0);
              setIsPlaying(!isPlaying);
            }}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] disabled:opacity-40 text-[var(--paper)] text-xs font-medium cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            onClick={stepForward}
            disabled={disabled || currentStep >= total - 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--ink-line-strong)] bg-[var(--paper)] hover:bg-[var(--paper-deep)] disabled:opacity-40 text-xs font-medium cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep(Math.max(0, total - 1));
            }}
            disabled={disabled || currentStep >= total - 1}
            title="Last step"
            className="p-2 rounded-lg border border-[var(--ink-line)] bg-[var(--paper)] hover:bg-[var(--paper-deep)] disabled:opacity-40 cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Pace selector: stroll / walk / run */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[var(--bark-soft)] mr-1">Pace:</span>
          <div className="inline-flex rounded-full border border-[var(--ink-line)] bg-[var(--paper)] p-0.5">
            {SPEEDS.map((s) => (
              <button
                key={s.id}
                onClick={() => setPlaybackSpeed(s.id)}
                className={`px-2.5 py-1 rounded-full font-serif-note transition-colors cursor-pointer ${
                  playbackSpeed === s.id
                    ? "bg-[var(--moss)] text-[var(--paper)]"
                    : "text-[var(--bark-soft)] hover:text-[var(--bark)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
