"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { Decoration, DecorationSet, EditorView } from "@codemirror/view";
import { StateEffect, StateField } from "@codemirror/state";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  FastForward,
  HelpCircle,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CAFE_LEVELS, getCafeLevel, getChapter } from "@/lib/codecafe/levels";
import { mapCafeError } from "@/lib/codecafe/errors";
import { cafeWorker } from "@/lib/codecafe/workerClient";
import {
  playCupClink,
  playNotePop,
  playReceiptZip,
  playServedChime,
} from "@/lib/codecafe/sound";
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
  "type-blank": "Stage 2 · Type One Value",
  "fill-blank": "Stage 3 · Fill the Blank",
  write: "Stage 4 · Write It Yourself",
  sandbox: "Open Shift · Free Brew",
};

function getWarmCheckTip(code: string): string | null {
  const lines = code.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (/^(for|def|if|elif|else)\b/.test(trimmed) && !trimmed.endsWith(":")) {
      return `Line ${i + 1}: Don't forget a colon \`:\` at the end of \`${trimmed.split(" ")[0]}\` lines!`;
    }
    const doubleQuotes = (trimmed.match(/"/g) || []).length;
    if (doubleQuotes % 2 !== 0) {
      return `Line ${i + 1}: Looks like an unclosed quote \`"\` — every opening quote needs a closing one.`;
    }
  }
  return null;
}

export function CafeWorkspaceView() {
  const levelId = useCafeStore((s) => s.levelId);
  const tweakValue = useCafeStore((s) => s.tweakValue);
  const typeBlankValue = useCafeStore((s) => s.typeBlankValue);
  const blankValue = useCafeStore((s) => s.blankValue);
  const writeCode = useCafeStore((s) => s.writeCode);
  const steps = useCafeStore((s) => s.steps);
  const currentStep = useCafeStore((s) => s.currentStep);
  const isRunning = useCafeStore((s) => s.isRunning);
  const runtimeReady = useCafeStore((s) => s.runtimeReady);
  const validation = useCafeStore((s) => s.validation);
  const showServedModal = useCafeStore((s) => s.showServedModal);
  const showHint = useCafeStore((s) => s.showHint);
  const soundEnabled = useCafeStore((s) => s.soundEnabled);

  const setView = useCafeStore((s) => s.setView);
  const toggleSound = useCafeStore((s) => s.toggleSound);
  const openLevel = useCafeStore((s) => s.openLevel);
  const openLesson = useCafeStore((s) => s.openLesson);
  const openQuiz = useCafeStore((s) => s.openQuiz);
  const setTweakValue = useCafeStore((s) => s.setTweakValue);
  const setTypeBlankValue = useCafeStore((s) => s.setTypeBlankValue);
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
  const [forceEditor, setForceEditor] = useState(false);
  const prevStepRef = useRef<number>(-1);

  const level = getCafeLevel(levelId);
  const chapter = getChapter(level.chapterId);
  const isSandbox = level.mode === "sandbox";
  const levelIdx = CAFE_LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel =
    levelIdx >= 0 && levelIdx < CAFE_LEVELS.length - 1
      ? CAFE_LEVELS[levelIdx + 1]
      : null;
  const isLastInChapter = !isSandbox && (!nextLevel || nextLevel.chapterId !== level.chapterId);

  // Reset forceEditor when switching levels
  useEffect(() => {
    setForceEditor(false);
  }, [levelId]);

  const isEditorMode = level.mode === "write" || level.mode === "sandbox" || forceEditor;

  // Assemble the runnable Python code for the current stage
  const effectiveCode = useMemo(() => {
    if (isEditorMode) {
      return writeCode;
    }
    if (level.mode === "tweak" && level.tweakSlot) {
      return level.codeTemplate.replace(
        level.tweakSlot.placeholder,
        tweakValue || level.tweakSlot.defaultValue
      );
    }
    if (level.mode === "type-blank" && level.typeBlankSlot) {
      const cleaned = typeBlankValue.trim();
      const val = level.typeBlankSlot.wrapInQuotes
        ? `"${cleaned.replace(/"/g, "")}"`
        : cleaned || "0";
      return level.codeTemplate.replace(level.typeBlankSlot.placeholder, val);
    }
    if (level.mode === "fill-blank" && level.blankSlot) {
      return level.codeTemplate.replace(
        level.blankSlot.placeholder,
        blankValue || "None"
      );
    }
    return level.codeTemplate;
  }, [isEditorMode, level, tweakValue, typeBlankValue, blankValue, writeCode]);

  const activeStep = steps[currentStep];
  const prevStep = currentStep > 0 ? steps[currentStep - 1] : undefined;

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

  // Tactile optional sound effects when stepping
  useEffect(() => {
    if (!soundEnabled || !activeStep || prevStepRef.current === currentStep) return;
    prevStepRef.current = currentStep;
    const prevCups = prevStep?.cups.length ?? 0;
    const prevReceipt = prevStep?.receipt.length ?? 0;
    if (activeStep.cups.length > prevCups) {
      playCupClink();
    } else if (activeStep.receipt.length > prevReceipt) {
      playReceiptZip();
    } else if (Object.values(activeStep.notes).some((n) => n.changed)) {
      playNotePop();
    }
  }, [soundEnabled, activeStep, prevStep, currentStep]);

  useEffect(() => {
    if (soundEnabled && showServedModal) {
      playServedChime();
    }
  }, [soundEnabled, showServedModal]);

  const runAndStep = useCallback(
    async (jumpAll = false) => {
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

  // Keyboard shortcut: Ctrl+Enter / Cmd+Enter to run/step
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runAndStep(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [runAndStep]);

  function insertChip(snippet: string) {
    const trimmed = writeCode.trimEnd();
    const next = trimmed ? `${trimmed}\n${snippet}` : snippet;
    setWriteCode(next);
  }

  const friendlyErr = useMemo(() => {
    if (!activeStep?.error) return null;
    return mapCafeError(activeStep.error);
  }, [activeStep]);

  const warmCheckTip = useMemo(() => {
    if (!isEditorMode) return null;
    if (friendlyErr) return null;
    return getWarmCheckTip(writeCode);
  }, [isEditorMode, writeCode, friendlyErr]);

  // Extract lines of active recipe card for live checklist
  const recipeBodyLines = useMemo(() => {
    if (!activeStep?.recipeCard) return [];
    const lines = effectiveCode.split("\n");
    const defIdx = lines.findIndex((l) =>
      l.trim().startsWith(`def ${activeStep.recipeCard!.name}(`)
    );
    if (defIdx === -1) return [];
    const body: Array<{ lineNo: number; text: string }> = [];
    for (let i = defIdx + 1; i < lines.length; i++) {
      if (lines[i].startsWith("    ") || lines[i].startsWith("\t")) {
        body.push({ lineNo: i + 1, text: lines[i].trim() });
      } else if (lines[i].trim() !== "") {
        break;
      }
    }
    return body;
  }, [activeStep?.recipeCard, effectiveCode]);

  const noteList = Object.values(activeStep?.notes ?? {});
  const cups = activeStep?.cups ?? [];
  const receipt = activeStep?.receipt ?? [];
  const recipeCard = activeStep?.recipeCard ?? null;

  const isBlankMissing =
    !isEditorMode &&
    ((level.mode === "fill-blank" && !blankValue) ||
      (level.mode === "type-blank" && !typeBlankValue.trim()));

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Top Bar */}
      <header className="px-4 md:px-8 py-3.5 border-b-2 border-[var(--ink)]/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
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

          {!isSandbox && (
            <button
              onClick={() => openLesson(level.chapterId)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--ink)]/25 bg-[var(--milk)] hover:bg-[var(--peach)] text-xs font-bold cursor-pointer"
            >
              <span>Review Lesson</span>
            </button>
          )}
        </div>

        {/* Chapter headline */}
        <div className="hidden md:flex items-center gap-2">
          <span className="font-display text-xl font-extrabold text-[var(--ink)]">
            {isSandbox ? "Free Brew." : `${chapter.title}.`}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--peach)] text-[var(--ink)]">
            {STAGE_BADGES[level.mode]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            title={soundEnabled ? "Mute cafe sounds" : "Enable cafe sounds"}
            className="p-2 rounded-full border border-[var(--ink)]/25 bg-[var(--panel)] hover:bg-[var(--peach)] text-[var(--ink)] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[var(--accent)]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--cocoa)]" />
            )}
          </button>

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
            <option value="free-brew">★ Free Brew Sandbox</option>
          </select>
        </div>
      </header>

      {/* Main 2-Panel Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: ORDER TICKET (CODE + TUTOR) */}
        <section className="lg:col-span-6 rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] shadow-[6px_6px_0_#2E2118] overflow-hidden flex flex-col">
          <div className="ticket-edge h-3 w-full" />

          <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col">
            {/* Level title & 1-line instruction */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-code font-bold uppercase tracking-wider text-[var(--cocoa)]">
                  {isSandbox
                    ? "Open Shift · Free Brew"
                    : `Order #${String(level.order).padStart(2, "0")} · ${level.title}`}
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
              {isEditorMode ? (
                <div className="min-h-[210px]">
                  <div className="px-3.5 py-2 bg-[var(--peach)]/55 border-b border-[var(--ink)]/15 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                    <span>✍️ Type your Python code below</span>
                    {forceEditor && (
                      <button
                        type="button"
                        onClick={() => setForceEditor(false)}
                        className="text-[var(--cocoa)] hover:text-[var(--ink)] underline cursor-pointer"
                      >
                        Back to guided mode
                      </button>
                    )}
                  </div>
                  <CodeMirror
                    value={writeCode}
                    height="200px"
                    placeholder="Type your Python code here..."
                    extensions={[python(), activeLineField]}
                    onChange={(v) => setWriteCode(v)}
                    onCreateEditor={(view) => setCmView(view)}
                    basicSetup={{
                      lineNumbers: true,
                      foldGutter: false,
                      highlightActiveLine: true,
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

                        <div className="flex-1 whitespace-pre overflow-x-auto flex items-center flex-wrap">
                          {/* Type-Blank inline text input */}
                          {level.mode === "type-blank" &&
                          level.typeBlankSlot &&
                          rawLine.includes(level.typeBlankSlot.placeholder) ? (
                            <>
                              <span>{rawLine.split(level.typeBlankSlot.placeholder)[0]}</span>
                              {level.typeBlankSlot.wrapInQuotes && (
                                <span className="text-[var(--accent)] font-bold">&quot;</span>
                              )}
                              <input
                                type="text"
                                value={typeBlankValue}
                                onChange={(e) => setTypeBlankValue(e.target.value)}
                                placeholder={level.typeBlankSlot.inputPlaceholder}
                                aria-label="Type your Python value"
                                className="w-28 mx-0.5 px-2.5 py-0.5 rounded-lg border-2 border-dashed border-[var(--accent)] bg-[var(--milk)] font-code text-sm font-bold text-[var(--ink)] focus:outline-none focus:border-solid focus:bg-white"
                              />
                              {level.typeBlankSlot.wrapInQuotes && (
                                <span className="text-[var(--accent)] font-bold">&quot;</span>
                              )}
                              <span>{rawLine.split(level.typeBlankSlot.placeholder)[1]}</span>
                            </>
                          ) : level.mode === "tweak" &&
                            level.tweakSlot &&
                            rawLine.includes(level.tweakSlot.placeholder) ? (
                            <>
                              <span>{rawLine.split(level.tweakSlot.placeholder)[0]}</span>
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
                              <span>{rawLine.split(level.tweakSlot.placeholder)[1]}</span>
                            </>
                          ) : level.mode === "fill-blank" &&
                            level.blankSlot &&
                            rawLine.includes(level.blankSlot.placeholder) ? (
                            <>
                              <span>{rawLine.split(level.blankSlot.placeholder)[0]}</span>
                              <span
                                className={`inline-block px-3 py-0.5 mx-1 rounded-lg border-2 border-dashed font-bold ${
                                  blankValue
                                    ? "bg-[var(--peach)] border-[var(--accent)] text-[var(--ink)]"
                                    : "bg-[var(--milk)] border-[var(--accent)] text-[var(--cocoa)]"
                                }`}
                              >
                                {blankValue || "___"}
                              </span>
                              <span>{rawLine.split(level.blankSlot.placeholder)[1]}</span>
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

            {/* Switch to free typing on guided levels */}
            {!isEditorMode && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setWriteCode(effectiveCode);
                    setForceEditor(true);
                  }}
                  className="text-xs font-bold text-[var(--cocoa)] hover:text-[var(--accent)] underline cursor-pointer"
                >
                  ✍️ Want to type this code yourself? Open editor
                </button>
              </div>
            )}

            {/* Tap-to-Insert Command Chips for Write & Sandbox modes */}
            {isEditorMode &&
              level.commandChips &&
              level.commandChips.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--cocoa)]">
                    Type above, or tap a chip to insert a line:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {level.commandChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => insertChip(chip)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--milk)] hover:bg-[var(--peach)] border border-[var(--ink)]/30 font-code text-xs font-bold text-[var(--ink)] cursor-pointer transition-colors"
                      >
                        <Plus className="w-3 h-3 text-[var(--accent)]" />
                        <span>{chip.trim()}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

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

            {/* Live Syntax Warm-Check Tip */}
            {warmCheckTip && (
              <div className="rounded-xl bg-[var(--milk)] border border-[var(--accent)]/60 px-3.5 py-2 text-xs font-semibold text-[var(--ink)]">
                ✨ Quick check: {warmCheckTip}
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
                          ? isEditorMode
                            ? "Run & Step My Code"
                            : "Step Next"
                          : currentStep < steps.length - 1
                          ? "Step Next"
                          : isSandbox
                          ? "Run Again"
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
                    ? level.mode === "type-blank"
                      ? "Type your answer in the dashed box above, then press Step Next!"
                      : "Pick a chip above to fill the blank, then press Step Next!"
                    : "Press Step Next (or Ctrl+Enter) to watch the cafe counter react.")}
              </p>
              {steps.length > 0 && (
                <span className="text-xs font-code font-bold text-[var(--cocoa)] shrink-0">
                  {currentStep + 1}/{steps.length}
                </span>
              )}
            </div>

            {/* Feedback if finished stepping but didn't pass */}
            {!isSandbox &&
              validation &&
              !validation.passed &&
              steps.length > 0 &&
              currentStep === steps.length - 1 && (
                <div className="rounded-2xl bg-[var(--peach)]/70 border border-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--ink)]">
                  {validation.feedback}
                </div>
              )}
          </div>
        </section>

        {/* RIGHT PANEL: THE CAFE COUNTER */}
        <section className="lg:col-span-6 space-y-5">
          {/* Top: Counter Scene */}
          <div className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--panel)] p-5 shadow-[6px_6px_0_#2E2118] space-y-4">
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

            {/* Receipt Printer */}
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

            {/* Open Recipe Card with live step checklist */}
            {recipeCard && (
              <div className="mt-3 rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg)] p-4 shadow-[4px_4px_0_#FF7000] animate-note-slap space-y-2.5">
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

                {recipeBodyLines.length > 0 && (
                  <div className="space-y-1 pt-1">
                    {recipeBodyLines.map((stepLine) => {
                      const isCurrent = stepLine.lineNo === recipeCard.currentLine;
                      const isPast = stepLine.lineNo < recipeCard.currentLine;
                      return (
                        <div
                          key={stepLine.lineNo}
                          className={`flex items-center gap-2 px-2.5 py-1 rounded-lg font-code text-xs font-bold ${
                            isCurrent
                              ? "bg-[var(--accent)]/25 text-[var(--ink)]"
                              : isPast
                              ? "text-[var(--leaf)]"
                              : "text-[var(--cocoa)]"
                          }`}
                        >
                          {isPast ? (
                            <Check className="w-3.5 h-3.5 text-[var(--leaf)] stroke-[3]" />
                          ) : isCurrent ? (
                            <span className="text-[var(--accent)]">▶</span>
                          ) : (
                            <span className="w-3.5 text-center">·</span>
                          )}
                          <span>{stepLine.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* "Served!" Celebration Modal */}
      {!isSandbox && showServedModal && validation?.passed && (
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
