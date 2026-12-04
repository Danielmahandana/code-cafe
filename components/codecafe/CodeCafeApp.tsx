"use client";

import React from "react";
import { useCafeStore } from "@/lib/codecafe/useCafeStore";
import { CafeLandingView } from "./CafeLandingView";
import { MenuBoardView } from "./MenuBoardView";
import { ChapterLessonView } from "./ChapterLessonView";
import { CafeWorkspaceView } from "./CafeWorkspaceView";
import { ChapterQuizView } from "./ChapterQuizView";

export function CodeCafeApp() {
  const view = useCafeStore((s) => s.view);

  if (view === "menu") return <MenuBoardView />;
  if (view === "lesson") return <ChapterLessonView />;
  if (view === "quiz") return <ChapterQuizView />;
  if (view === "cafe") return <CafeWorkspaceView />;
  return <CafeLandingView />;
}
