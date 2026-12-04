"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getLevelById } from "@/lib/levels/curriculum";
import { LevelValidationResult, PlaybackSpeed, TraceStep } from "@/lib/types";

export type AppView = "landing" | "trail" | "workspace";

interface TraceStoreState {
  view: AppView;
  levelId: string;
  code: string;
  savedCodeByLevel: Record<string, string>;
  completedLevels: string[];
  editorTheme: "paper" | "canopy";

  // Execution state
  trace: TraceStep[];
  currentStep: number;
  isPlaying: boolean;
  playbackSpeed: PlaybackSpeed;
  isRunning: boolean;
  runtimeStatus: "idle" | "loading" | "ready" | "error";
  stepLimitHit: boolean;
  timedOut: boolean;
  validation: LevelValidationResult | null;

  // Tutor & Checkpoint state
  tutorOpen: boolean;
  hintTier: number; // 0 = none revealed, 1..3
  checkpointDismissedForRun: boolean;
  activeCheckpointOpen: boolean;

  // Actions
  setView: (view: AppView) => void;
  selectLevel: (levelId: string, overrideCode?: string) => void;
  setCode: (code: string) => void;
  resetCode: () => void;
  setEditorTheme: (theme: "paper" | "canopy") => void;

  setRuntimeStatus: (status: "idle" | "loading" | "ready" | "error") => void;
  setIsRunning: (running: boolean) => void;
  setTraceResult: (
    trace: TraceStep[],
    validation: LevelValidationResult | null,
    opts?: { stepLimitHit?: boolean; timedOut?: boolean }
  ) => void;
  setCurrentStep: (step: number) => void;
  stepForward: () => void;
  stepBack: () => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: PlaybackSpeed) => void;

  setTutorOpen: (open: boolean) => void;
  revealNextHint: () => void;
  setActiveCheckpointOpen: (open: boolean) => void;
  dismissCheckpointForRun: () => void;
}

const initialLevel = getLevelById("w1-l1");

export const useTraceStore = create<TraceStoreState>()(
  persist(
    (set, get) => ({
      view: "landing",
      levelId: initialLevel.id,
      code: initialLevel.starterCode,
      savedCodeByLevel: {},
      completedLevels: [],
      editorTheme: "paper",

      trace: [],
      currentStep: 0,
      isPlaying: false,
      playbackSpeed: "walk",
      isRunning: false,
      runtimeStatus: "idle",
      stepLimitHit: false,
      timedOut: false,
      validation: null,

      tutorOpen: false,
      hintTier: 0,
      checkpointDismissedForRun: false,
      activeCheckpointOpen: false,

      setView: (view) => set({ view, isPlaying: false }),

      selectLevel: (levelId, overrideCode) => {
        const level = getLevelById(levelId);
        const saved = get().savedCodeByLevel[levelId];
        set({
          view: "workspace",
          levelId: level.id,
          code: overrideCode ?? saved ?? level.starterCode,
          trace: [],
          currentStep: 0,
          isPlaying: false,
          stepLimitHit: false,
          timedOut: false,
          validation: null,
          hintTier: 0,
          checkpointDismissedForRun: false,
          activeCheckpointOpen: false,
        });
      },

      setCode: (code) => {
        const { levelId, savedCodeByLevel } = get();
        set({
          code,
          savedCodeByLevel: { ...savedCodeByLevel, [levelId]: code },
        });
      },

      resetCode: () => {
        const level = getLevelById(get().levelId);
        const { savedCodeByLevel } = get();
        const nextSaved = { ...savedCodeByLevel };
        delete nextSaved[level.id];
        set({
          code: level.starterCode,
          savedCodeByLevel: nextSaved,
          trace: [],
          currentStep: 0,
          isPlaying: false,
          validation: null,
          stepLimitHit: false,
          timedOut: false,
        });
      },

      setEditorTheme: (editorTheme) => set({ editorTheme }),
      setRuntimeStatus: (runtimeStatus) => set({ runtimeStatus }),
      setIsRunning: (isRunning) => set({ isRunning }),

      setTraceResult: (trace, validation, opts) => {
        const { levelId, completedLevels } = get();
        const nextCompleted =
          validation?.passed && !completedLevels.includes(levelId)
            ? [...completedLevels, levelId]
            : completedLevels;

        set({
          trace,
          currentStep: 0,
          isPlaying: false,
          isRunning: false,
          stepLimitHit: Boolean(opts?.stepLimitHit),
          timedOut: Boolean(opts?.timedOut),
          validation,
          completedLevels: nextCompleted,
          checkpointDismissedForRun: false,
          activeCheckpointOpen: false,
        });
      },

      setCurrentStep: (step) => {
        const { trace } = get();
        if (trace.length === 0) return;
        const clamped = Math.max(0, Math.min(step, trace.length - 1));
        set({ currentStep: clamped });
      },

      stepForward: () => {
        const { currentStep, trace } = get();
        if (currentStep < trace.length - 1) {
          set({ currentStep: currentStep + 1 });
        } else {
          set({ isPlaying: false });
        }
      },

      stepBack: () => {
        const { currentStep } = get();
        if (currentStep > 0) {
          set({ currentStep: currentStep - 1, isPlaying: false });
        }
      },

      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
      setTutorOpen: (tutorOpen) => set({ tutorOpen }),
      revealNextHint: () => set((s) => ({ hintTier: Math.min(3, s.hintTier + 1) })),
      setActiveCheckpointOpen: (activeCheckpointOpen) => set({ activeCheckpointOpen }),
      dismissCheckpointForRun: () =>
        set({ checkpointDismissedForRun: true, activeCheckpointOpen: false }),
    }),
    {
      name: "tracelab-field-notebook-v1",
      partialize: (state) => ({
        completedLevels: state.completedLevels,
        savedCodeByLevel: state.savedCodeByLevel,
        editorTheme: state.editorTheme,
      }),
    }
  )
);
