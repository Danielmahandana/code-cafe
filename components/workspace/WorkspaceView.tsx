"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Compass, Share2 } from "lucide-react";
import { getLevelById, getWorldById, LEVELS } from "@/lib/levels/curriculum";
import { pyodideClient } from "@/lib/pyodide/workerClient";
import { useTraceStore } from "@/lib/store/useTraceStore";
import { SeedlingMark } from "@/components/UnderstoryIcons";
import { EditorPane } from "./EditorPane";
import { MemoryPane } from "./MemoryPane";
import { GameCanvasPane } from "./GameCanvasPane";
import { PlaybackBar } from "./PlaybackBar";
import { PredictModal } from "./PredictModal";
import { TutorDrawer } from "./TutorDrawer";

const SPEED_MS = {
  stroll: 950,
  walk: 520,
  run: 220,
};

export function WorkspaceView() {
  const levelId = useTraceStore((s) => s.levelId);
  const code = useTraceStore((s) => s.code);
  const trace = useTraceStore((s) => s.trace);
  const currentStep = useTraceStore((s) => s.currentStep);
  const isPlaying = useTraceStore((s) => s.isPlaying);
  const playbackSpeed = useTraceStore((s) => s.playbackSpeed);
  const validation = useTraceStore((s) => s.validation);
  const tutorOpen = useTraceStore((s) => s.tutorOpen);
  const activeCheckpointOpen = useTraceStore((s) => s.activeCheckpointOpen);
  const checkpointDismissedForRun = useTraceStore((s) => s.checkpointDismissedForRun);

  const setView = useTraceStore((s) => s.setView);
  const selectLevel = useTraceStore((s) => s.selectLevel);
  const setIsRunning = useTraceStore((s) => s.setIsRunning);
  const setRuntimeStatus = useTraceStore((s) => s.setRuntimeStatus);
  const setTraceResult = useTraceStore((s) => s.setTraceResult);
  const stepForward = useTraceStore((s) => s.stepForward);
  const setIsPlaying = useTraceStore((s) => s.setIsPlaying);
  const setTutorOpen = useTraceStore((s) => s.setTutorOpen);
  const setActiveCheckpointOpen = useTraceStore((s) => s.setActiveCheckpointOpen);
  const dismissCheckpointForRun = useTraceStore((s) => s.dismissCheckpointForRun);

  const [copiedShare, setCopiedShare] = useState(false);

  const level = getLevelById(levelId);
  const world = getWorldById(level.worldId);
  const levelIndex = LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = levelIndex >= 0 && levelIndex < LEVELS.length - 1 ? LEVELS[levelIndex + 1] : null;

  const activeStep = trace[currentStep];
  const prevStep = currentStep > 0 ? trace[currentStep - 1] : undefined;
  const codeLines = code.split("\n");

  // Warm up Pyodide worker in background as soon as workspace mounts
  useEffect(() => {
    setRuntimeStatus("loading");
    pyodideClient
      .warmup()
      .then(() => setRuntimeStatus("ready"))
      .catch(() => setRuntimeStatus("error"));
  }, [setRuntimeStatus]);

  // Playback interval
  useEffect(() => {
    if (!isPlaying || activeCheckpointOpen) return;
    const id = setInterval(() => {
      stepForward();
    }, SPEED_MS[playbackSpeed]);
    return () => clearInterval(id);
  }, [isPlaying, playbackSpeed, stepForward, activeCheckpointOpen]);

  // Trigger Predict-Before-Step checkpoint when reaching target line
  useEffect(() => {
    if (!level.checkpoint || checkpointDismissedForRun || !activeStep) return;
    if (activeStep.lineNo === level.checkpoint.triggerLineNo) {
      setIsPlaying(false);
      setActiveCheckpointOpen(true);
    }
  }, [
    activeStep,
    level.checkpoint,
    checkpointDismissedForRun,
    setIsPlaying,
    setActiveCheckpointOpen,
  ]);

  const handleRunTrace = useCallback(async () => {
    setIsRunning(true);
    const result = await pyodideClient.runAndTrace(code, level.grid);
    if (result.timedOut) {
      setTraceResult([], null, { stepLimitHit: true, timedOut: true });
      return;
    }
    const validationRes = level.validate(result.steps, code);
    setTraceResult(result.steps, validationRes, {
      stepLimitHit: result.stepLimitHit,
    });
  }, [code, level, setIsRunning, setTraceResult]);

  function handleShareUrl() {
    try {
      const encoded = btoa(unescape(encodeURIComponent(code)));
      const url = `${window.location.origin}${window.location.pathname}?level=${level.id}&code=${encodeURIComponent(encoded)}`;
      navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="px-4 md:px-6 py-3 border-b border-[var(--ink-line)] bg-[var(--paper)]/90 backdrop-blur-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setView("landing")}
            className="flex items-center gap-2 hover:opacity-80 cursor-pointer shrink-0"
          >
            <div className="w-7 h-7 rounded-full bg-[var(--moss)] text-[var(--paper)] flex items-center justify-center">
              <SeedlingMark className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-semibold hidden sm:inline">
              TraceLab
            </span>
          </button>

          <div className="h-4 w-px bg-[var(--ink-line)]" />

          <button
            onClick={() => setView("trail")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--bark-soft)] hover:text-[var(--bark)] cursor-pointer shrink-0"
          >
            <Compass className="w-4 h-4 text-[var(--moss)]" />
            <span>The Trail</span>
          </button>

          <span className="text-[var(--ink-line-strong)] hidden md:inline">/</span>
          <span className="text-xs font-code text-[var(--bark-soft)] hidden md:inline truncate">
            World {world.number}: {world.title}
          </span>
        </div>

        {/* Right controls: Level switcher + Share */}
        <div className="flex items-center gap-2">
          <select
            value={level.id}
            onChange={(e) => selectLevel(e.target.value)}
            aria-label="Select level"
            className="text-xs font-code bg-[var(--paper-card)] border border-[var(--ink-line-strong)] rounded-lg px-2.5 py-1.5 text-[var(--bark)] cursor-pointer"
          >
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                L{l.order}: {l.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleShareUrl}
            title="Copy shareable link with your code"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--ink-line)] bg-[var(--paper-card)] hover:bg-[var(--paper-deep)] text-xs text-[var(--bark)] cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--moss)]" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <main className="flex-1 p-3 md:p-4 flex flex-col gap-3 max-w-[1600px] w-full mx-auto">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          <div className="lg:col-span-4 flex flex-col">
            <EditorPane
              level={level}
              activeStep={activeStep}
              onRunTrace={handleRunTrace}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <MemoryPane
              activeStep={activeStep}
              prevStep={prevStep}
              codeLines={codeLines}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <GameCanvasPane
              level={level}
              activeStep={activeStep}
              validation={validation}
              hasNextLevel={Boolean(nextLevel)}
              onNextLevel={() => nextLevel && selectLevel(nextLevel.id)}
            />
          </div>
        </div>

        {/* Bottom Topographic Playback Bar */}
        <PlaybackBar trace={trace} codeLines={codeLines} />
      </main>

      {/* Predict-Before-Step Modal */}
      {activeCheckpointOpen && level.checkpoint && (
        <PredictModal
          checkpoint={level.checkpoint}
          onContinue={dismissCheckpointForRun}
        />
      )}

      {/* Sliding Socratic Tutor Drawer */}
      <TutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        level={level}
        code={code}
        activeStep={activeStep}
      />
    </div>
  );
}
