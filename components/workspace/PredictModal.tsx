"use client";

import React, { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { PredictCheckpoint } from "@/lib/types";
import { SeedlingMark } from "@/components/UnderstoryIcons";

interface PredictModalProps {
  checkpoint: PredictCheckpoint;
  onContinue: () => void;
}

export function PredictModal({ checkpoint, onContinue }: PredictModalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === checkpoint.correctIndex;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bark)]/35 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="notebook-pane max-w-md w-full rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-code uppercase tracking-wider text-[var(--moss)]">
          <SeedlingMark className="w-4 h-4" />
          <span>Predict Before Stepping</span>
        </div>

        <h3 className="font-display text-xl font-medium text-[var(--bark)] leading-snug">
          {checkpoint.question}
        </h3>

        <div className="space-y-2.5">
          {checkpoint.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const isRightOption = idx === checkpoint.correctIndex;
            let style =
              "bg-[var(--paper)] border-[var(--ink-line-strong)] hover:border-[var(--moss)]";
            if (answered) {
              if (isRightOption) {
                style = "bg-[var(--moss-soft)] border-[var(--moss)] text-[var(--moss-deep)]";
              } else if (isPicked) {
                style = "bg-[var(--saffron-soft)] border-[var(--saffron)] text-[var(--bark)]";
              } else {
                style = "bg-[var(--paper)]/60 border-[var(--ink-line)] opacity-65";
              }
            }

            return (
              <button
                key={idx}
                disabled={answered}
                onClick={() => setSelected(idx)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-code flex items-center justify-between gap-2 transition-colors cursor-pointer ${style}`}
              >
                <span>{opt}</span>
                {answered && isRightOption && (
                  <Check className="w-4 h-4 text-[var(--moss)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="rounded-xl bg-[var(--paper-deep)] border border-[var(--ink-line)] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--bark)]">
              {isCorrect ? "Spot on!" : "Good guess — here's what happens:"}
            </div>
            <p className="text-sm font-serif-note text-[var(--bark-soft)] leading-relaxed">
              {checkpoint.explanation}
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={onContinue}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] text-[var(--paper)] text-sm font-medium cursor-pointer"
          >
            <span>{answered ? "Reveal next frame" : "Skip checkpoint"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
