"use client";

import React from "react";
import { ArrowRight, Layers } from "lucide-react";
import { TraceStep } from "@/lib/types";
import { narrateStep } from "@/lib/tutor/narrator";
import { SeedlingMark } from "@/components/UnderstoryIcons";

interface MemoryPaneProps {
  activeStep?: TraceStep;
  prevStep?: TraceStep;
  codeLines: string[];
}

export function MemoryPane({ activeStep, prevStep, codeLines }: MemoryPaneProps) {
  const stack = activeStep?.stack ?? [];
  const heapEntries = Object.values(activeStep?.heap ?? {});
  const narration = narrateStep(activeStep, prevStep, codeLines);

  return (
    <section className="notebook-pane rounded-2xl flex flex-col overflow-hidden h-full min-h-[460px]">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[var(--ink-line)] bg-[var(--paper)]/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--moss)]" />
          <h2 className="font-display text-base font-semibold text-[var(--bark)]">
            Memory & Call Stack
          </h2>
        </div>
        {activeStep && (
          <span className="text-[11px] font-code text-[var(--bark-soft)]">
            Line {activeStep.lineNo} · {activeStep.event}
          </span>
        )}
      </div>

      {/* Main Desk Diagram */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {!activeStep ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12 space-y-3">
            <div className="w-12 h-12 rounded-full bg-[var(--moss-soft)] text-[var(--moss)] flex items-center justify-center">
              <SeedlingMark className="w-6 h-6" />
            </div>
            <p className="font-display text-lg text-[var(--bark)]">
              Memory is quiet for now
            </p>
            <p className="font-serif-note text-sm text-[var(--bark-soft)] max-w-xs">
              Click <strong>Run & Trace</strong> to watch stack frames push onto the
              desk and variables ink themselves in line by line.
            </p>
          </div>
        ) : (
          <>
            {/* Stack Frames: Rendered top-of-stack first (active call at top, Global at bottom) */}
            <div className="space-y-3">
              <div className="text-[10px] font-code uppercase tracking-widest text-[var(--bark-soft)]">
                Call Stack ({stack.length} {stack.length === 1 ? "frame" : "frames"})
              </div>

              <div className="flex flex-col-reverse gap-3">
                {stack.map((frame, idx) => {
                  const isTop = idx === stack.length - 1;
                  const isGlobal = frame.funcName === "<module>";
                  const entries = Object.entries(frame.locals);

                  return (
                    <div
                      key={`${frame.funcName}-${idx}`}
                      className={`animate-frame-push rounded-xl border p-3.5 transition-all ${
                        isTop
                          ? "bg-[var(--paper)] border-[var(--moss)]/60 shadow-sm"
                          : "bg-[var(--paper-deep)]/55 border-[var(--ink-line)] opacity-85"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--ink-line)]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isTop ? "bg-[var(--moss)]" : "bg-[var(--ink-line-strong)]"
                            }`}
                          />
                          <span className="font-code text-xs font-semibold text-[var(--bark)]">
                            {isGlobal ? "Global Frame" : `${frame.funcName}()`}
                          </span>
                        </div>
                        <span className="text-[10px] font-code text-[var(--bark-soft)]">
                          line {frame.lineNo}
                        </span>
                      </div>

                      {entries.length === 0 ? (
                        <p className="text-xs font-serif-note italic text-[var(--bark-soft)]">
                          No variables in this frame yet.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {entries.map(([name, info]) => (
                            <div
                              key={`${name}-${info.value}-${activeStep.stepIndex}`}
                              className={`hand-box px-3 py-2 bg-[var(--paper-card)] ${
                                info.changed ? "animate-saffron-flash" : ""
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--bark-soft)] truncate">
                                  {name}
                                </span>
                                <span className="text-[10px] font-code uppercase tracking-wider text-[var(--clay)]">
                                  {info.type}
                                </span>
                              </div>

                              <div className="font-code text-sm text-[var(--bark)] flex flex-wrap items-center gap-1.5">
                                {info.previousValue !== undefined && (
                                  <span className="line-through text-[var(--bark-soft)] opacity-60 text-xs">
                                    {info.previousValue}
                                  </span>
                                )}
                                {info.heapId ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-[var(--moss-deep)] font-medium">
                                    <ArrowRight className="w-3.5 h-3.5" />
                                    <span>ref #{info.heapId.slice(-4)}</span>
                                  </span>
                                ) : (
                                  <span className="font-semibold break-all">
                                    {info.value}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Return value stamp */}
                      {isTop && activeStep.event === "return" && activeStep.returnValue && (
                        <div className="mt-3 pt-2 border-t border-dashed border-[var(--saffron)] flex items-center justify-between text-xs">
                          <span className="font-serif-note italic text-[var(--bark-soft)]">
                            Return value
                          </span>
                          <span className="font-code font-semibold px-2 py-0.5 rounded bg-[var(--saffron-soft)] text-[var(--bark)]">
                            {activeStep.returnValue}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Heap Objects (Lists / Dicts) */}
            {heapEntries.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--ink-line)]">
                <div className="text-[10px] font-code uppercase tracking-widest text-[var(--bark-soft)]">
                  Heap Objects (Shared References)
                </div>
                <div className="space-y-2.5">
                  {heapEntries.map((obj) => (
                    <div
                      key={obj.id}
                      className="hand-box p-3 bg-[var(--paper)] space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px] font-code">
                        <span className="text-[var(--moss-deep)] font-semibold">
                          ref #{obj.id.slice(-4)}
                        </span>
                        <span className="uppercase text-[var(--clay)]">{obj.type}</span>
                      </div>

                      {obj.items && (
                        <div className="flex flex-wrap gap-1.5">
                          {obj.items.map((item, i) => (
                            <div
                              key={i}
                              className="rounded border border-[var(--ink-line-strong)] bg-[var(--paper-card)] px-2 py-1 text-xs font-code flex items-center gap-1.5"
                            >
                              <span className="text-[10px] text-[var(--bark-soft)]">
                                {i}:
                              </span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {obj.entries && (
                        <div className="space-y-1">
                          {obj.entries.map((entry, i) => (
                            <div
                              key={i}
                              className="text-xs font-code flex items-center gap-2"
                            >
                              <span className="text-[var(--bark-soft)]">{entry.key}</span>
                              <span>→</span>
                              <span className="font-medium">{entry.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Seedling Step Narration Footer */}
      <div className="px-4 py-3.5 border-t border-[var(--ink-line)] bg-[var(--paper-deep)]/60 flex items-start gap-2.5">
        <SeedlingMark className="w-4 h-4 text-[var(--moss)] shrink-0 mt-0.5" />
        <p className="font-serif-note italic text-sm text-[var(--bark)] leading-relaxed">
          {narration}
        </p>
      </div>
    </section>
  );
}
