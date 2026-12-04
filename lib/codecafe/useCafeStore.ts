"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CAFE_LEVELS, getCafeLevel } from "@/lib/codecafe/levels";
import { CafeStep, ChapterId, LevelValidation } from "@/lib/codecafe/types";

export type CafeView = "landing" | "menu" | "lesson" | "cafe" | "quiz";

interface CafeStore {
  view: CafeView;
  activeChapterId: ChapterId;
  levelId: string;
  completedIds: string[];
  completedLessons: ChapterId[];
  passedQuizzes: ChapterId[];
  soundEnabled: boolean;

  // Per-level interactive code state
  tweakValue: string;
  typeBlankValue: string;
  blankValue: string;
  writeCode: string;

  // Trace state
  steps: CafeStep[];
  currentStep: number;
  isRunning: boolean;
  runtimeReady: boolean;
  validation: LevelValidation | null;
  showServedModal: boolean;
  showHint: boolean;

  setView: (view: CafeView) => void;
  toggleSound: () => void;
  openLesson: (chapterId: ChapterId) => void;
  completeLessonAndStart: (chapterId: ChapterId) => void;
  openQuiz: (chapterId: ChapterId) => void;
  markQuizPassed: (chapterId: ChapterId) => void;
  openLevel: (levelId: string) => void;
  setTweakValue: (val: string) => void;
  setTypeBlankValue: (val: string) => void;
  setBlankValue: (val: string) => void;
  setWriteCode: (code: string) => void;

  setRuntimeReady: (ready: boolean) => void;
  setIsRunning: (running: boolean) => void;
  setTraceResult: (steps: CafeStep[], validation: LevelValidation) => void;
  setCurrentStep: (idx: number) => void;
  stepNext: () => void;
  stepBack: () => void;
  jumpToEnd: () => void;
  setShowServedModal: (open: boolean) => void;
  toggleHint: () => void;
}

const firstLevel = CAFE_LEVELS[0];

export const useCafeStore = create<CafeStore>()(
  persist(
    (set, get) => ({
      view: "landing",
      activeChapterId: "sticky-notes",
      levelId: firstLevel.id,
      completedIds: [],
      completedLessons: [],
      passedQuizzes: [],
      soundEnabled: false,

      tweakValue: firstLevel.tweakSlot?.defaultValue ?? "",
      typeBlankValue: "",
      blankValue: "",
      writeCode: firstLevel.codeTemplate,

      steps: [],
      currentStep: 0,
      isRunning: false,
      runtimeReady: false,
      validation: null,
      showServedModal: false,
      showHint: false,

      setView: (view) => set({ view }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

      openLesson: (chapterId) =>
        set({
          view: "lesson",
          activeChapterId: chapterId,
          showServedModal: false,
        }),

      completeLessonAndStart: (chapterId) => {
        const { completedLessons, openLevel } = get();
        if (!completedLessons.includes(chapterId)) {
          set({ completedLessons: [...completedLessons, chapterId] });
        }
        const firstInChapter =
          CAFE_LEVELS.find((l) => l.chapterId === chapterId) ?? CAFE_LEVELS[0];
        openLevel(firstInChapter.id);
      },

      openQuiz: (chapterId) =>
        set({
          view: "quiz",
          activeChapterId: chapterId,
          showServedModal: false,
        }),

      markQuizPassed: (chapterId) => {
        const { passedQuizzes } = get();
        if (!passedQuizzes.includes(chapterId)) {
          set({ passedQuizzes: [...passedQuizzes, chapterId] });
        }
      },

      openLevel: (levelId) => {
        const lvl = getCafeLevel(levelId);
        set({
          view: "cafe",
          activeChapterId: lvl.chapterId,
          levelId: lvl.id,
          tweakValue: lvl.tweakSlot?.defaultValue ?? "",
          typeBlankValue: "",
          blankValue: "",
          writeCode: lvl.codeTemplate,
          steps: [],
          currentStep: 0,
          validation: null,
          showServedModal: false,
          showHint: false,
        });
      },

      setTweakValue: (tweakValue) =>
        set({ tweakValue, steps: [], currentStep: 0, validation: null }),
      setTypeBlankValue: (typeBlankValue) =>
        set({ typeBlankValue, steps: [], currentStep: 0, validation: null }),
      setBlankValue: (blankValue) =>
        set({ blankValue, steps: [], currentStep: 0, validation: null }),
      setWriteCode: (writeCode) =>
        set({ writeCode, steps: [], currentStep: 0, validation: null }),

      setRuntimeReady: (runtimeReady) => set({ runtimeReady }),
      setIsRunning: (isRunning) => set({ isRunning }),

      setTraceResult: (steps, validation) => {
        const { levelId, completedIds } = get();
        const nextCompleted =
          validation.passed && levelId !== "free-brew" && !completedIds.includes(levelId)
            ? [...completedIds, levelId]
            : completedIds;
        set({
          steps,
          currentStep: 0,
          isRunning: false,
          validation,
          completedIds: nextCompleted,
          showServedModal: false,
        });
      },

      setCurrentStep: (idx) => {
        const { steps, validation } = get();
        if (steps.length === 0) return;
        const clamped = Math.max(0, Math.min(idx, steps.length - 1));
        const reachedEnd = clamped === steps.length - 1;
        set({
          currentStep: clamped,
          showServedModal: reachedEnd && Boolean(validation?.passed),
        });
      },

      stepNext: () => {
        const { currentStep, steps, validation } = get();
        if (currentStep < steps.length - 1) {
          const next = currentStep + 1;
          const reachedEnd = next === steps.length - 1;
          set({
            currentStep: next,
            showServedModal: reachedEnd && Boolean(validation?.passed),
          });
        } else if (steps.length > 0 && validation?.passed) {
          set({ showServedModal: true });
        }
      },

      stepBack: () => {
        const { currentStep } = get();
        if (currentStep > 0) {
          set({ currentStep: currentStep - 1, showServedModal: false });
        }
      },

      jumpToEnd: () => {
        const { steps, validation } = get();
        if (steps.length === 0) return;
        set({
          currentStep: steps.length - 1,
          showServedModal: Boolean(validation?.passed),
        });
      },

      setShowServedModal: (showServedModal) => set({ showServedModal }),
      toggleHint: () => set((s) => ({ showHint: !s.showHint })),
    }),
    {
      name: "codecafe-progress-v3",
      partialize: (s) => ({
        completedIds: s.completedIds,
        completedLessons: s.completedLessons,
        passedQuizzes: s.passedQuizzes,
        soundEnabled: s.soundEnabled,
      }),
    }
  )
);
