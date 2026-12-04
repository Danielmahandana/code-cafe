"use client";

import React, { useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { Decoration, DecorationSet, EditorView } from "@codemirror/view";
import { StateField, StateEffect } from "@codemirror/state";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import { LevelDef, TraceStep } from "@/lib/types";
import { mapFriendlyError } from "@/lib/tutor/errorMapper";
import { useTraceStore } from "@/lib/store/useTraceStore";

interface LineHighlightState {
  currentLine?: number;
  nextLine?: number;
  errorLine?: number;
}

const setLineHighlights = StateEffect.define<LineHighlightState>();

const lineHighlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    for (const e of tr.effects) {
      if (e.is(setLineHighlights)) {
        const builder: Array<{ from: number; deco: Decoration }> = [];
        const { currentLine, nextLine, errorLine } = e.value;
        const doc = tr.state.doc;

        if (errorLine && errorLine >= 1 && errorLine <= doc.lines) {
          const line = doc.line(errorLine);
          builder.push({
            from: line.from,
            deco: Decoration.line({ class: "cm-tracelab-error-line" }),
          });
        } else {
          if (currentLine && currentLine >= 1 && currentLine <= doc.lines) {
            const line = doc.line(currentLine);
            builder.push({
              from: line.from,
              deco: Decoration.line({ class: "cm-tracelab-current-line" }),
            });
          }
          if (
            nextLine &&
            nextLine !== currentLine &&
            nextLine >= 1 &&
            nextLine <= doc.lines
          ) {
            const line = doc.line(nextLine);
            builder.push({
              from: line.from,
              deco: Decoration.line({ class: "cm-tracelab-next-line" }),
            });
          }
        }

        builder.sort((a, b) => a.from - b.from);
        return Decoration.set(builder.map((b) => b.deco.range(b.from)));
      }
    }
    return decorations.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

const paperTheme = EditorView.theme({
  "&": {
    backgroundColor: "#FBF8F3",
    color: "#2B241E",
  },
  ".cm-gutters": {
    backgroundColor: "#F3EDE2",
    color: "#8B7D70",
    borderRight: "1px solid rgba(43, 36, 30, 0.12)",
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(43, 36, 30, 0.03)",
  },
  ".cm-cursor": {
    borderLeftColor: "#4A6B57",
  },
});

const canopyTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#1F2A24",
      color: "#E8E2D5",
    },
    ".cm-gutters": {
      backgroundColor: "#19221D",
      color: "#7F9387",
      borderRight: "1px solid rgba(232, 226, 213, 0.12)",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(232, 226, 213, 0.05)",
    },
    ".cm-cursor": {
      borderLeftColor: "#D9A441",
    },
  },
  { dark: true }
);

interface EditorPaneProps {
  level: LevelDef;
  activeStep?: TraceStep;
  onRunTrace: () => void;
}

export function EditorPane({ level, activeStep, onRunTrace }: EditorPaneProps) {
  const code = useTraceStore((s) => s.code);
  const setCode = useTraceStore((s) => s.setCode);
  const resetCode = useTraceStore((s) => s.resetCode);
  const editorTheme = useTraceStore((s) => s.editorTheme);
  const setEditorTheme = useTraceStore((s) => s.setEditorTheme);
  const isRunning = useTraceStore((s) => s.isRunning);
  const runtimeStatus = useTraceStore((s) => s.runtimeStatus);
  const hintTier = useTraceStore((s) => s.hintTier);
  const revealNextHint = useTraceStore((s) => s.revealNextHint);
  const setTutorOpen = useTraceStore((s) => s.setTutorOpen);
  const stepLimitHit = useTraceStore((s) => s.stepLimitHit);
  const timedOut = useTraceStore((s) => s.timedOut);

  const [editorView, setEditorView] = useState<EditorView | null>(null);
  const [showRawError, setShowRawError] = useState(false);
  const [showApis, setShowApis] = useState(false);

  // Sync line highlights whenever activeStep changes
  React.useEffect(() => {
    if (!editorView) return;
    editorView.dispatch({
      effects: setLineHighlights.of({
        currentLine: activeStep?.lineNo,
        nextLine: activeStep?.nextLineNo,
        errorLine: activeStep?.error?.lineNo ?? (activeStep?.error ? activeStep.lineNo : undefined),
      }),
    });
  }, [editorView, activeStep]);

  const extensions = useMemo(
    () => [
      python(),
      lineHighlightField,
      editorTheme === "canopy" ? canopyTheme : paperTheme,
    ],
    [editorTheme]
  );

  const friendlyError = useMemo(() => {
    if (!activeStep?.error) return null;
    return mapFriendlyError(activeStep.error, code);
  }, [activeStep, code]);

  return (
    <section className="notebook-pane rounded-2xl flex flex-col overflow-hidden h-full min-h-[460px]">
      {/* Mission Brief Header */}
      <div className="px-4 py-3.5 border-b border-[var(--ink-line)] bg-[var(--paper)]/70 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-code uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--moss-soft)] text-[var(--moss-deep)] font-medium">
              Level {level.order}
            </span>
            <h2 className="font-display text-base font-semibold text-[var(--bark)]">
              {level.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                setEditorTheme(editorTheme === "paper" ? "canopy" : "paper")
              }
              title="Toggle Paper / Canopy editor surface"
              className="p-1.5 rounded-lg border border-[var(--ink-line)] hover:bg-[var(--paper-deep)] text-[var(--bark-soft)] cursor-pointer"
            >
              {editorTheme === "paper" ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={resetCode}
              title="Reset starter code"
              className="p-1.5 rounded-lg border border-[var(--ink-line)] hover:bg-[var(--paper-deep)] text-[var(--bark-soft)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="font-serif-note text-sm leading-relaxed text-[var(--bark)]">
          {level.missionBrief}
        </p>

        {/* Collapsible API reference */}
        <div>
          <button
            onClick={() => setShowApis((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-code text-[var(--moss)] hover:underline cursor-pointer"
          >
            {showApis ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Available commands ({level.allowedApis.length})
          </button>
          {showApis && (
            <div className="mt-2 grid grid-cols-1 gap-1.5 p-2.5 rounded-xl bg-[var(--paper-deep)]/70 border border-[var(--ink-line)]">
              {level.allowedApis.map((api) => (
                <div key={api.name} className="text-xs flex flex-col">
                  <code className="font-code text-[var(--moss-deep)] font-medium">
                    {api.signature}
                  </code>
                  <span className="text-[var(--bark-soft)]">{api.description}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CodeMirror Editor */}
      <div className="flex-1 min-h-[220px] overflow-auto">
        <CodeMirror
          value={code}
          height="100%"
          extensions={extensions}
          onChange={(val) => setCode(val)}
          onCreateEditor={(view) => setEditorView(view)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: false,
            autocompletion: true,
          }}
        />
      </div>

      {/* Friendly Traceback / Watchdog Alert */}
      {(friendlyError || stepLimitHit || timedOut) && (
        <div className="mx-3 mb-3 p-3.5 rounded-xl bg-[var(--clay-soft)] border border-[var(--clay)]/40 space-y-2">
          {stepLimitHit || timedOut ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--clay)]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Loop Watchdog Paused Execution</span>
              </div>
              <p className="text-xs font-serif-note text-[var(--bark)] leading-relaxed">
                This loop is still running after 500 steps — that might be an infinite
                loop. Want to step back to where it started?
              </p>
            </div>
          ) : (
            friendlyError && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--clay)]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{friendlyError.title}</span>
                  </div>
                  <button
                    onClick={() => setTutorOpen(true)}
                    className="text-[11px] font-medium text-[var(--moss-deep)] underline cursor-pointer"
                  >
                    Explain why
                  </button>
                </div>
                <p className="text-xs font-serif-note text-[var(--bark)] leading-relaxed">
                  {friendlyError.explanation}
                </p>
                <p className="text-xs text-[var(--bark-soft)]">
                  <strong className="text-[var(--bark)]">Try:</strong>{" "}
                  {friendlyError.suggestion}
                </p>
                <button
                  onClick={() => setShowRawError((v) => !v)}
                  className="text-[11px] font-code text-[var(--bark-soft)] hover:text-[var(--bark)] cursor-pointer"
                >
                  {showRawError ? "Hide raw Python error" : "Show raw Python error"}
                </button>
                {showRawError && (
                  <pre className="text-[11px] font-code bg-[var(--paper)]/80 p-2 rounded border border-[var(--ink-line)] overflow-x-auto text-[var(--clay)]">
                    {friendlyError.rawType}: {friendlyError.rawMessage}
                  </pre>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* 3-Tier Hint Ladder */}
      {hintTier > 0 && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-[var(--saffron-soft)]/60 border border-[var(--saffron)]/50 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-code uppercase tracking-wider text-[var(--bark-soft)]">
            <span>Hint {hintTier} of 3</span>
            {hintTier < 3 && (
              <button
                onClick={revealNextHint}
                className="text-[var(--moss-deep)] font-semibold hover:underline cursor-pointer"
              >
                Next hint →
              </button>
            )}
          </div>
          <p className="text-xs font-serif-note text-[var(--bark)] leading-relaxed">
            {level.hints[hintTier - 1]}
          </p>
        </div>
      )}

      {/* Action Footer */}
      <div className="px-4 py-3 border-t border-[var(--ink-line)] bg-[var(--paper)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={revealNextHint}
            disabled={hintTier >= 3}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--ink-line-strong)] bg-[var(--paper-card)] hover:bg-[var(--paper-deep)] disabled:opacity-45 text-xs font-medium text-[var(--bark)] cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--saffron)]" />
            <span>{hintTier === 0 ? "Hint" : `Hint (${hintTier}/3)`}</span>
          </button>

          <button
            onClick={() => setTutorOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--ink-line-strong)] bg-[var(--paper-card)] hover:bg-[var(--paper-deep)] text-xs font-medium text-[var(--bark)] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--moss)]" />
            <span className="hidden sm:inline">Ask Tutor</span>
          </button>
        </div>

        <button
          onClick={onRunTrace}
          disabled={isRunning}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] disabled:opacity-60 text-[var(--paper)] text-sm font-medium shadow-sm transition-colors cursor-pointer"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {runtimeStatus === "loading" ? "Loading Python..." : "Tracing..."}
              </span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Run & Trace</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
