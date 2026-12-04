"use client";

import React, { useEffect } from "react";
import { useTraceStore } from "@/lib/store/useTraceStore";
import { LandingView } from "./LandingView";
import { TrailMapView } from "./TrailMapView";
import { WorkspaceView } from "./workspace/WorkspaceView";

export function TraceLabApp() {
  const view = useTraceStore((s) => s.view);
  const selectLevel = useTraceStore((s) => s.selectLevel);

  // Hydrate shared level/code from URL query params if present
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const levelParam = params.get("level");
    const codeParam = params.get("code");
    if (levelParam) {
      let decodedCode: string | undefined;
      if (codeParam) {
        try {
          decodedCode = decodeURIComponent(escape(atob(codeParam)));
        } catch {
          decodedCode = undefined;
        }
      }
      selectLevel(levelParam, decodedCode);
    }
  }, [selectLevel]);

  if (view === "trail") return <TrailMapView />;
  if (view === "workspace") return <WorkspaceView />;
  return <LandingView />;
}
