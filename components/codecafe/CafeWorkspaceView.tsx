"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { Decoration, DecorationSet, EditorView } from "@codemirror/view";
import { StateEffect, StateField } from "@codemirror/state";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  FastForward,
  HelpCircle,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";
import { CAFE_LEVELS, getCafeLevel, getChapter } from "@/lib/codecafe/levels";
import { mapCafeError } from "@/lib/codecafe/errors";
import { cafeWorker } from "@/lib/codecafe/workerClient";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { CoffeeCup, CustomerBlob, SparkAsterisk } from "./CafeArtwork";

const setActiveLineEffect = StateEffect.define<number | undefined>();

const activeLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decos, tr) {
    for (const e of tr.effects) {
      if (e.is(setActiveLineEffect)) {
        const lineNo = e.value;
        if (!lineNo || lineNo < 1 || lineNo > tr.state.doc.lines) {
          return Decoration.none;
        }
        const line = tr.state.doc.line(lineNo);
        return Decoration.set([
          Decoration.line({ class: "cm-cafe-active-line" }).range(line.from),
        ]);
      }
    }
    return decos.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

const STAGE_BADGES: Record<string, string> = {
  watch: "Stage 1 · Watch & Step",
  tweak: "Stage 2 · Tweak One Value",
  "fill-blank": "Stage 3 · Fill the Blank",
  write: "Stage 4 · Write It Yourself",
};

export function CafeWorkspaceView() {
  const levelId = useCafeStore((s) => s.levelId);
  const tweakValue = useCafeStore((s) => s.tweakValue);
  const blankValue = useCafeStore((s) => s.blankValue);
  const writeCode = useCafeStore((s) => s.writeCode);
  const steps = useCafeStore((s) => s.steps);
  const currentStep = useCafeStore((s) => s.currentStep);
  const isRunning = useCafeStore((s) => s.isRunning);
  const runtimeReady = useCafeStore((s) => s.runtimeReady);
  const validation = useCafeStore((s) => s.validation);
  const showServedModal = useCafeStore((s) => s.showServedModal);
  const showHint = useCafeStore((s) => s.showHint);

  const setView = useCafeStore((s) => s.setView);
  const openLevel = useCafeStore((s) => s.openLevel);
  const openLesson = useCafeStore((s) => s.openLesson);
  const openQuiz = useCafeStore((s) => s.openQuiz);
  const setTweakValue = useCafeStore((s) => s.setTweakValue);
  const setBlankValue = useCafeStore((s) => s.setBlankValue);
  const setWriteCode = useCafeStore((s) => s.setWriteCode);
  const setRuntimeReady = useCafeStore((s) => s.setRuntimeReady);
  const setIsRunning = useCafeStore((s) => s.setIsRunning);
  const setTraceResult = useCafeStore((s) => s.setTraceResult);
  const stepNext = useCafeStore((s) => s.stepNext);
  const stepBack = useCafeStore((s) => s.stepBack);
  const jumpToEnd = useCafeStore((s) => s.jumpToEnd);
  const setShowServedModal = useCafeStore((s) => s.setShowServedModal);
  const toggleHint = useCafeStore((s) => s.toggleHint);

  const [cmView, setCmView] = useState<EditorView | null>(null);

  const level = getCafeLevel(levelId);
  const chapter = getChapter(level.chapterId);
  const levelIdx = CAFE_LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel =
    levelIdx >= 0 && levelIdx < CAFE_LEVELS.length - 1
      ? CAFE_LEVELS[levelIdx + 1]
      : null;
  const isLastInChapter = !nextLevel || nextLevel.chapterId !== level.chapterId;

  // Assemble the runnable Python code for the current stage
  const effectiveCode = useMemo(() => {
    if (level.mode === "tweak" && level.tweakSlot) {
      return level.codeTemplate.replace(
        level.tweakSlot.placeholder,
        tweakValue || level.tweakSlot.defaultValue
      );
    }
    if (level.mode === "fill-blank" && level.blankSlot) {
      return level.codeTemplate.replace(
        level.blankSlot.placeholder,
        blankValue || "None"
      );
    }
    if (level.mode === "write") {
      return writeCode;
    }
    return level.codeTemplate;
  }, [level, tweakValue, blankValue, writeCode]);

  const activeStep = steps[currentStep];

  // Warm up Pyodide in background
  useEffect(() => {
    cafeWorker
      .warmup()
      .then(() => setRuntimeReady(true))
      .catch(() => setRuntimeReady(false));
  }, [setRuntimeReady]);

  // Sync CodeMirror active line highlight
  useEffect(() => {
    if (!cmView) return;
    cmView.dispatch({ effects: setActiveLineEffect.of(activeStep?.line) });
  }, [cmView, activeStep]);

  const runAndStep = useCallback(
    async (jumpAll = false) => {
      // If we already have steps for this code, just advance!
      if (steps.length > 0 && !jumpAll) {
        stepNext();
        return;
      }
      if (steps.length > 0 && jumpAll) {
        jumpToEnd();
        return;
      }
      setIsRunning(true);
      const res = await cafeWorker.runCode(effectiveCode);
      const val = level.validate(res.steps, effectiveCode);
      setTraceResult(res.steps, val);
      if (jumpAll && res.steps.length > 0) {
        useCafeStore.getState().jumpToEnd();
      }
    },
    [steps.length, stepNext, jumpToEnd, setIsRunning, effectiveCode, level, setTraceResult]
  );

  const friendlyErr = useMemo(() => {
    if (!activeStep?.error) return null;
    return mapCafeError(activeStep.error);
  }, [activeStep]);

  const noteList = Object.values(activeStep?.notes ?? {});
  const cups = activeStep?.cups ?? [];
  const receipt = activeStep?.receipt ?? [];
  const recipeCard = activeStep?.recipeCard ?? null;

  const isBlankMissing = level.mode === "fill-blank" && !blankValue;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Top Bar */}
      <header className="px-4 md:px-8 py-3.5 border-b-2 border-[var(--ink)]/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView("landing")}
            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
          >
            <SparkAsterisk className="w-6 h-6 text-[var(--accent)]" />
            <span className="font-display text-xl font-extrabold tracking-tight">
              CodeCafe
            </span>
          </button>

          <button
            onClick={() => setView("menu")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--ink)]/25 bg-[var(--panel)] hover:bg-[var(--peach)] text-xs font-bold cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>

          <button
            onClick={() => openLesson(level.chapterId)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--ink)]/25 bg-[var(--milk)] hover:bg-[var(--peach)] text-xs font-bold cursor-pointer"
          >
            <span>Review Lesson</span>
          </button>
        </div>

        {/* Chapter headline */}
        <div className="hidden md:flex items-center gap-2">
          <span className="font-display text-xl font-extrabold text-[var(--ink)]">
            {chapter.title}.
          </span>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--peach)] text-[var(--ink)]">
            {STAGE_BADGES[level.mode]}
          </span>
        </div>

        <select
          value={level.id}
          onChange={(e) => openLevel(e.target.value)}
          aria-label="Choose level"
          className="text-xs font-bold bg-[var(--panel)] border-2 border-[var(--ink)] rounded-full px-3 py-1.5 cursor-pointer"
        >
          {CAFE_LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              #{l.order} · {l.title}
            </option>
          ))}
        </select>
      </header>

      {/* Main 2-Panel Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================ */}
        {/* LEFT PANEL: ORDER TICKET (CODE + TUTOR)                      */}
        {/* ============================================================ */}
        <section className="lg:col-span-6 rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] shadow-[6px_6px_0_#2E2118] overflow-hidden flex flex-col">
          {/* Perforated ticket top edge */}
          <div className="ticket-edge h-3 w-full" />

          <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col">
            {/* Level title & 1-line instruction */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-code font-bold uppercase tracking-wider text-[var(--cocoa)]">
                  Order #{String(level.order).padStart(2, "0")} · {level.title}
                </span>
                <button
                  onClick={toggleHint}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--cocoa)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Hint</span>
                </button>
              </div>
              <p className="text-base font-semibold text-[var(--ink)] leading-snug">
                {level.instruction}
              </p>
              {showHint && (
                <div className="rounded-xl bg-[var(--peach)]/70 border border-[var(--ink)]/20 px-3.5 py-2 text-xs font-medium text-[var(--ink)]">
                  💡 {level.hint}
                </div>
              )}
            </div>

            {/* Stage-Adaptive Code Ticket */}
            <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg)] overflow-hidden">
              {level.mode === "write" ? (
                <div className="min-h-[180px]">
                  <CodeMirror
                    value={writeCode}
                    height="190px"
                    extensions={[python(), activeLineField]}
                    onChange={(v) => setWriteCode(v)}
                    onCreateEditor={(view) => setCmView(view)}
                    basicSetup={{
                      lineNumbers: true,
                      foldGutter: false,
                      highlightActiveLine: false,
                    }}
                  />
                </div>
              ) : (
                <div className="p-4 font-code text-[16px] leading-[1.85] space-y-1">
                  {level.codeTemplate.split("\n").map((rawLine, idx) => {
                    const lineNo = idx + 1;
                    const isCurrent = activeStep?.line === lineNo;
                    return (
                      <div
                        key={lineNo}
                        className={`flex items-center gap-3 px-2.5 py-1 rounded-xl transition-all duration-150 ${
                          isCurrent
                            ? "bg-[var(--accent)]/30 font-bold"
                            : "hover:bg-[var(--milk)]"
                        }`}
                      >
                        <span className="w-6 text-xs text-[var(--cocoa)] select-none shrink-0 flex items-center">
                          {isCurrent ? (
                            <span className="text-[var(--accent)] font-black text-base">
                              ▶
                            </span>
                          ) : (
                            String(lineNo).padStart(2, "0")
                          )}
                        </span>

                        <div className="flex-1 whitespace-pre overflow-x-auto">
                          {/* Tweak Mode inline peach pill */}
                          {level.mode === "tweak" &&
                          level.tweakSlot &&
                          rawLine.includes(level.tweakSlot.placeholder) ? (
                            <>
                              {rawLine.split(level.tweakSlot.placeholder)[0]}
                              <span className="inline-flex items-center gap-1 mx-1">
                                {level.tweakSlot.options.map((opt) => {
                                  const selected =
                                    (tweakValue || level.tweakSlot!.defaultValue) ===
                                    opt.codeValue;
                                  return (
                                    <button
                                      key={opt.codeValue}
                                      type="button"
                                      onClick={() => setTweakValue(opt.codeValue)}
                                      className={`px-2.5 py-0.5 rounded-full text-sm font-bold border-2 transition-all cursor-pointer ${
                                        selected
                                          ? "bg-[var(--peach)] border-[var(--accent)] text-[var(--ink)] scale-105"
                                          : "bg-[var(--milk)] border-[var(--ink)]/20 text-[var(--cocoa)] hover:border-[var(--ink)]"
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </span>
                              {rawLine.split(level.tweakSlot.placeholder)[1]}
                            </>
                          ) : level.mode === "fill-blank" &&
                            level.blankSlot &&
                            rawLine.includes(level.blankSlot.placeholder) ? (
                            /* Fill-in-the-blank dashed orange slot */
                            <>
                              {rawLine.split(level.blankSlot.placeholder)[0]}
                              <span
                                className={`inline-block px-3 py-0.5 mx-1 rounded-lg border-2 border-dashed font-bold ${
                                  blankValue
                                    ? "bg-[var(--peach)] border-[var(--accent)] text-[var(--ink)]"
                                    : "bg-[var(--milk)] border-[var(--accent)] text-[var(--cocoa)]"
                                }`}
                              >
                                {blankValue || "___"}
                              </span>
                              {rawLine.split(level.blankSlot.placeholder)[1]}
                            </>
                          ) : (
                            <span>{rawLine}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Fill-in-the-blank Choice Chips */}
            {level.mode === "fill-blank" && level.blankSlot && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--cocoa)]">
                  Tap a piece to snap it into the blank:
                </div>
                <div className="flex flex-wrap gap-2">
                  {level.blankSlot.choices.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setBlankValue(choice)}
                      className={`px-4 py-2 rounded-full font-code text-sm font-bold border-2 transition-all cursor-pointer ${
                        blankValue === choice
                          ? "bg-[var(--accent)] border-[var(--ink)] text-white shadow-[0_3px_0_#2E2118]"
                          : "bg-[var(--bg)] border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--peach)]"
                      }`}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Friendly Error Card */}
            {friendlyErr && (
              <div className="rounded-2xl bg-[var(--peach)] border-2 border-[var(--ink)] p-4 space-y-1.5">
                <div className="font-display text-sm font-extrabold text-[var(--ink)]">
                  {friendlyErr.headline}
                </div>
                <p className="text-xs font-medium text-[var(--ink)]/90">
                  {friendlyErr.tip}
                </p>
                <p className="text-[11px] font-code text-[var(--cocoa)] pt-1">
                  {friendlyErr.raw}
                </p>
              </div>
            )}

            {/* Big Step Next + Back + Run All */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => runAndStep(false)}
                  disabled={isRunning || isBlankMissing}
                  className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[var(--accent)] hover:bg-[#e56400] disabled:opacity-50 text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] active:translate-y-0.5 transition-all cursor-pointer ${
                    level.mode === "watch" && steps.length === 0
                      ? "animate-breathe"
                      : ""
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{runtimeReady ? "Brewing..." : "Warming up Python..."}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {steps.length === 0
                          ? "Step Next"
                          : currentStep < steps.length - 1
                          ? "Step Next"
                          : "Check Order"}
                      </span>
                    </>
                  )}
                </button>

                <button
                  onClick={stepBack}
                  disabled={currentStep === 0 || steps.length === 0}
                  className="inline-flex items-center gap-1 px-4 py-3 rounded-full border-2 border-[var(--cocoa)] text-[var(--cocoa)] hover:bg-[var(--milk)] disabled:opacity-35 text-sm font-bold cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => runAndStep(true)}
                  disabled={isRunning || isBlankMissing}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--cocoa)] hover:text-[var(--accent)] disabled:opacity-40 cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>Run All</span>
                </button>
                {steps.length > 0 && (
                  <button
                    onClick={() => openLevel(level.id)}
                    title="Reset order"
                    className="p-1.5 rounded-full hover:bg-[var(--milk)] text-[var(--cocoa)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Single Plain-English Narration Sentence */}
            <div className="rounded-2xl bg-[var(--bg)] border-2 border-[var(--ink)]/15 px-4 py-3.5 flex items-center justify-between gap-3">
              <p className="text-[16px] font-bold text-[var(--ink)] leading-snug">
                {activeStep?.narration ??
                  (isBlankMissing
                    ? "Pick a chip above to fill the blank, then press Step Next!"
                    : "Press Step Next to run line 1 and watch the cafe counter react.")}
              </p>
              {steps.length > 0 && (
                <span className="text-xs font-code font-bold text-[var(--cocoa)] shrink-0">
                  {currentStep + 1}/{steps.length}
                </span>
              )}
            </div>

            {/* Feedback if finished stepping but didn't pass */}
            {validation &&
              !validation.passed &&
              steps.length > 0 &&
              currentStep === steps.length - 1 && (
                <div className="rounded-2xl bg-[var(--peach)]/70 border border-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--ink)]">
                  {validation.feedback}
                </div>
              )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* RIGHT PANEL: THE CAFE COUNTER                                */}
        {/* ============================================================ */}
        <section className="lg:col-span-6 space-y-5">
          {/* Top: Counter Scene */}
          <div className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] p-5 shadow-[6px_6px_0_#2E2118] space-y-4">
            {/* Customer + Speech Bubble + Loop Counter Badge */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <CustomerBlob className="w-16 h-16 shrink-0" />
                <div className="relative rounded-2xl bg-[var(--bg)] border-2 border-[var(--ink)] px-4 py-2.5">
                  <p className="font-hand text-2xl font-bold text-[var(--ink)] leading-tight">
                    &ldquo;{level.customerOrder}&rdquo;
                  </p>
                </div>
              </div>

              {cups.length > 0 && (
                <div className="px-3.5 py-1.5 rounded-full bg-[var(--accent)] text-white font-display font-extrabold text-sm shrink-0">
                  Cups: {cups.length}
                </div>
              )}
            </div>

            {/* Countertop with Served Cups */}
            <div className="rounded-2xl bg-[var(--bg)] border-2 border-[var(--ink)] min-h-[138px] p-4 flex flex-wrap items-end justify-center gap-4">
              {cups.length === 0 ? (
                <p className="font-hand text-xl text-[var(--cocoa)] self-center">
                  Counter is clear — waiting for drinks...
                </p>
              ) : (
                cups.map((drink, i) => <CoffeeCup key={`${drink}-${i}`} label={drink} />)
              )}
            </div>

            {/* Receipt Printer (Chapter 2+ or whenever print() runs) */}
            {receipt.length > 0 && (
              <div className="rounded-2xl bg-[var(--milk)] border-2 border-dashed border-[var(--ink)]/50 p-4 space-y-1 animate-receipt-slide">
                <div className="text-[11px] font-code uppercase tracking-widest text-[var(--cocoa)] font-bold pb-1 border-b border-dashed border-[var(--ink)]/25">
                  CODECAFE RECEIPT
                </div>
                {receipt.map((line, i) => (
                  <div
                    key={i}
                    className="font-code text-sm font-bold text-[var(--ink)] flex items-center justify-between"
                  >
                    <span>{line}</span>
                    {i === receipt.length - 1 && (
                      <span className="text-xs text-[var(--accent)]">★</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom: Sticky Notes & Open Recipe Card */}
          <div className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] p-5 shadow-[6px_6px_0_#2E2118] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                Sticky Notes
              </h2>
              <span className="text-xs font-bold text-[var(--cocoa)]">
                Python&apos;s memory on the counter
              </span>
            </div>

            {noteList.length === 0 ? (
              <p className="font-hand text-xl text-[var(--cocoa)] py-3">
                No sticky notes pinned yet...
              </p>
            ) : (
              <div className="flex flex-wrap gap-3.5">
                {noteList.map((note, idx) => (
                  <div
                    key={`${note.name}-${note.value}-${activeStep?.stepIndex}`}
                    style={
                      {
                        "--note-rot": idx % 2 === 0 ? "-2deg" : "2deg",
                      } as React.CSSProperties
                    }
                    className={`animate-note-slap min-w-[116px] rounded-xl border-2 border-[var(--ink)] px-3.5 py-2.5 shadow-[3px_3px_0_#2E2118] ${
                      idx % 2 === 0 ? "bg-[var(--peach)]" : "bg-[var(--milk)]"
                    } ${note.changed ? "ring-4 ring-[var(--accent)]/40" : ""}`}
                  >
                    <div className="text-[11px] font-code font-bold uppercase tracking-wider text-[var(--cocoa)]">
                      {note.name}
                    </div>
                    <div className="font-hand text-2xl font-bold text-[var(--ink)] flex items-center gap-2 mt-0.5">
                      {note.previousValue && (
                        <span className="line-through opacity-50 text-lg">
                          {note.previousValue}
                        </span>
                      )}
                      <span
                        className={
                          note.changed
                            ? "px-1.5 rounded-full border-2 border-[var(--accent)]"
                            : ""
                        }
                      >
                        {note.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Open Recipe Card (Chapter 4 Functions) */}
            {recipeCard && (
              <div className="mt-3 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg)] p-4 shadow-[4px_4px_0_#FF7000] animate-note-slap space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SparkAsterisk className="w-4 h-4 text-[var(--accent)]" />
                    <span className="font-display text-base font-extrabold">
                      Recipe Card: {recipeCard.name}()
                    </span>
                  </div>
                  {recipeCard.calledFromLine && (
                    <span className="text-[11px] font-code font-bold px-2 py-0.5 rounded-full bg-[var(--peach)] text-[var(--ink)]">
                      called from line {recipeCard.calledFromLine}
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[var(--cocoa)]">
                  Running line {recipeCard.currentLine} inside this recipe card...
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* "Served!" Celebration Modal */}
      {showServedModal && validation?.passed && (
        <div className="fixed inset-0 z-50 bg-[var(--ink)]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-[28px] border-2 border-[var(--ink)] bg-[var(--bg)] p-7 shadow-[8px_8px_0_#2E2118] space-y-5 text-center animate-note-slap">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-[var(--accent)] text-white flex items-center justify-center">
                <SparkAsterisk className="w-9 h-9" />
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-4xl font-extrabold text-[var(--ink)]">
                Served!
              </h2>
              <p className="font-hand text-2xl text-[var(--cocoa)]">
                Order #{level.order} complete
              </p>
            </div>

            {/* 3 receipt lines of what you learned */}
            <div className="rounded-2xl bg-[var(--panel)] border-2 border-dashed border-[var(--ink)]/40 p-4 text-left space-y-1.5">
              <div className="text-[10px] font-code uppercase tracking-widest text-[var(--cocoa)] font-bold">
                WHAT YOU LEARNED
              </div>
              {validation.receiptSummary.map((line, i) => (
                <div
                  key={i}
                  className="font-code text-xs font-semibold text-[var(--ink)] flex items-start gap-2"
                >
                  <span className="text-[var(--leaf)] font-black">✓</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {isLastInChapter ? (
                <button
                  onClick={() => openQuiz(level.chapterId)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] cursor-pointer"
                >
                  <span>Take Chapter {chapter.number} Mini-Quiz</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                nextLevel && (
                  <button
                    onClick={() => openLevel(nextLevel.id)}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[var(--accent)] hover:bg-[#e56400] text-white font-extrabold text-base shadow-[0_4px_0_#2E2118] cursor-pointer"
                  >
                    <span>Next Order: {nextLevel.title}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )
              )}

              <button
                onClick={() => setShowServedModal(false)}
                className="text-xs font-bold text-[var(--cocoa)] hover:text-[var(--ink)] cursor-pointer py-1"
              >
                Stay on this order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
