"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Circle, Terminal } from "lucide-react";
import { LevelDef, LevelValidationResult, TraceStep, WorldState } from "@/lib/types";
import { FernBloom } from "@/components/UnderstoryIcons";

interface GameCanvasPaneProps {
  level: LevelDef;
  activeStep?: TraceStep;
  validation: LevelValidationResult | null;
  onNextLevel?: () => void;
  hasNextLevel: boolean;
}

const FACING_ANGLE: Record<string, number> = {
  N: -90,
  E: 0,
  S: 90,
  W: 180,
};

export function GameCanvasPane({
  level,
  activeStep,
  validation,
  onNextLevel,
  hasNextLevel,
}: GameCanvasPaneProps) {
  const { grid } = level;

  // Pure function of trace[currentStep].worldState (or initial grid state)
  const world: WorldState = activeStep?.worldState ?? {
    botX: grid.startX,
    botY: grid.startY,
    facing: grid.startFacing,
    collected: [],
    path: [{ x: grid.startX, y: grid.startY }],
    crates: grid.crates ?? [],
    gates: grid.gates ?? [],
    fuel: grid.initialFuel,
    maxFuel: grid.maxFuel ?? 100,
    packetRoute: [],
  };

  const tileSize = 58;
  const pad = 16;
  const width = grid.cols * tileSize + pad * 2;
  const height = grid.rows * tileSize + pad * 2;

  const isWall = (x: number, y: number) =>
    Boolean(grid.walls?.some((w) => w.x === x && w.y === y));

  const pathPoints = (world.path ?? [])
    .map(
      (p) =>
        `${pad + p.x * tileSize + tileSize / 2},${pad + p.y * tileSize + tileSize / 2}`
    )
    .join(" ");

  const botCx = pad + world.botX * tileSize + tileSize / 2;
  const botCy = pad + world.botY * tileSize + tileSize / 2;
  const angle = FACING_ANGLE[world.facing] ?? 0;

  return (
    <section className="notebook-pane rounded-2xl flex flex-col overflow-hidden h-full min-h-[460px]">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[var(--ink-line)] bg-[var(--paper)]/70 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[var(--bark)]">
          Field World
        </h2>
        {world.fuel !== undefined && grid.initialFuel !== undefined && (
          <div className="flex items-center gap-2 text-xs font-code">
            <span className="text-[var(--bark-soft)]">FUEL</span>
            <div className="w-20 h-2.5 rounded-full bg-[var(--paper-deep)] border border-[var(--ink-line-strong)] overflow-hidden">
              <div
                className="h-full bg-[var(--saffron)] transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.max(0, (world.fuel / (world.maxFuel || 100)) * 100))}%`,
                }}
              />
            </div>
            <span className="font-semibold">{world.fuel}</span>
          </div>
        )}
      </div>

      {/* SVG Grid Stage */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4 overflow-y-auto">
        <div className="rounded-xl bg-[var(--paper-deep)] border border-[var(--ink-line)] p-3 flex items-center justify-center">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-w-[400px] h-auto select-none"
          >
            {/* Grid tiles */}
            {Array.from({ length: grid.rows }).map((_, y) =>
              Array.from({ length: grid.cols }).map((__, x) => {
                const tx = pad + x * tileSize;
                const ty = pad + y * tileSize;
                const wall = isWall(x, y);
                const goal = grid.goals?.find((g) => g.x === x && g.y === y);

                return (
                  <g key={`${x}-${y}`}>
                    <rect
                      x={tx + 2}
                      y={ty + 2}
                      width={tileSize - 4}
                      height={tileSize - 4}
                      rx={8}
                      fill={
                        wall
                          ? "#3D342C"
                          : goal
                          ? "rgba(217,164,65,0.18)"
                          : "#FBF8F3"
                      }
                      stroke={
                        goal
                          ? "#D9A441"
                          : wall
                          ? "#2B241E"
                          : "rgba(43,36,30,0.14)"
                      }
                      strokeWidth={goal ? 1.6 : 1}
                    />
                    {goal && (
                      <text
                        x={tx + tileSize / 2}
                        y={ty + tileSize - 10}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="var(--font-code)"
                        fill="#8A641E"
                        fontWeight="600"
                      >
                        {goal.label ?? "GOAL"}
                      </text>
                    )}
                    {wall && (
                      <path
                        d={`M ${tx + 12} ${ty + 18} L ${tx + tileSize - 12} ${ty + 18} M ${tx + 12} ${ty + 30} L ${tx + tileSize - 12} ${ty + 30} M ${tx + 12} ${ty + 42} L ${tx + tileSize - 12} ${ty + 42}`}
                        stroke="rgba(247,243,236,0.22)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* Dotted footpath trail */}
            {world.path && world.path.length > 1 && (
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#4A6B57"
                strokeWidth="2.5"
                strokeDasharray="4 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            )}

            {/* Storage Bay Crates (with crossed-out previous label!) */}
            {(world.crates ?? []).map((crate) => {
              const cx = pad + crate.x * tileSize + 5;
              const cy = pad + crate.y * tileSize + 5;
              const prev = crate.previousLabels?.[crate.previousLabels.length - 1];
              return (
                <g key={crate.id}>
                  <rect
                    x={cx}
                    y={cy}
                    width={tileSize - 10}
                    height={tileSize - 10}
                    rx={6}
                    fill="#F7F3EC"
                    stroke="#2B241E"
                    strokeWidth="1.5"
                  />
                  <text
                    x={cx + (tileSize - 10) / 2}
                    y={cy + 14}
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="var(--font-code)"
                    fill="#6B5E52"
                  >
                    CRATE {crate.id}
                  </text>
                  {prev && (
                    <text
                      x={cx + (tileSize - 10) / 2}
                      y={cy + 27}
                      textAnchor="middle"
                      fontSize="8"
                      fontFamily="var(--font-code)"
                      fill="#8B7D70"
                      textDecoration="line-through"
                    >
                      {prev}
                    </text>
                  )}
                  <text
                    x={cx + (tileSize - 10) / 2}
                    y={cy + 39}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="var(--font-code)"
                    fill="#2B241E"
                    fontWeight="700"
                  >
                    {crate.value || "—"}
                  </text>
                </g>
              );
            })}

            {/* Laser Gates */}
            {(world.gates ?? []).map((gate) => {
              const gx = pad + gate.x * tileSize;
              const gy = pad + gate.y * tileSize;
              return (
                <g key={gate.id}>
                  {gate.open ? (
                    <line
                      x1={gx + 8}
                      y1={gy + 8}
                      x2={gx + tileSize - 8}
                      y2={gy + 8}
                      stroke="#4A6B57"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  ) : (
                    <line
                      x1={gx + tileSize / 2}
                      y1={gy + 6}
                      x2={gx + tileSize / 2}
                      y2={gy + tileSize - 6}
                      stroke="#B85D43"
                      strokeWidth="3"
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                    />
                  )}
                  <text
                    x={gx + tileSize / 2}
                    y={gy + 16}
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="var(--font-code)"
                    fill={gate.open ? "#4A6B57" : "#B85D43"}
                    fontWeight="700"
                  >
                    {gate.label} {gate.open ? "OPEN" : "LOCK"}
                  </text>
                </g>
              );
            })}

            {/* Saffron Seed-Pods (Energy Cells) */}
            {(grid.cells ?? []).map((cell) => {
              const collected = world.collected.includes(cell.id);
              if (collected) return null;
              const cx = pad + cell.x * tileSize + tileSize / 2;
              const cy = pad + cell.y * tileSize + tileSize / 2;
              return (
                <g key={cell.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={10}
                    fill="#D9A441"
                    fillOpacity="0.25"
                    stroke="#D9A441"
                    strokeWidth="1.6"
                  />
                  <circle cx={cx} cy={cy} r={4.5} fill="#D9A441" />
                </g>
              );
            })}

            {/* Inked Field Rover with Compass Needle */}
            <g
              style={{
                transform: `translate(${botCx}px, ${botCy}px)`,
                transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <g
                style={{
                  transform: `rotate(${angle}deg)`,
                  transition: "transform 200ms ease-out",
                }}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={16}
                  fill="#4A6B57"
                  stroke="#2B241E"
                  strokeWidth="1.8"
                />
                <circle cx={0} cy={0} r={11} fill="#F7F3EC" />
                {/* Compass pointer */}
                <polygon points="9,0 -4,-5 -2,0 -4,5" fill="#B85D43" />
              </g>
            </g>
          </svg>
        </div>

        {/* Console stdout (when present) */}
        {activeStep?.stdout && (
          <div className="rounded-xl bg-[var(--paper)] border border-[var(--ink-line)] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-code uppercase tracking-wider text-[var(--bark-soft)]">
              <Terminal className="w-3 h-3" />
              <span>Console Output</span>
            </div>
            <pre className="font-code text-xs text-[var(--bark)] whitespace-pre-wrap">
              {activeStep.stdout}
            </pre>
          </div>
        )}

        {/* Validation Checklist / Win State Bloom */}
        {validation && (
          <div
            className={`rounded-xl p-3.5 border space-y-2.5 ${
              validation.passed
                ? "bg-[var(--moss-soft)] border-[var(--moss)]/50"
                : "bg-[var(--paper)] border-[var(--ink-line)]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-display text-sm font-semibold text-[var(--bark)]">
                  {validation.passed ? "Level Complete" : "Mission Checklist"}
                </div>
                <p className="text-xs font-serif-note text-[var(--bark-soft)]">
                  {validation.message}
                </p>
              </div>
              {validation.passed && (
                <FernBloom className="w-9 h-9 text-[var(--moss)] shrink-0" />
              )}
            </div>

            <ul className="space-y-1">
              {validation.checks.map((c, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-xs text-[var(--bark)]"
                >
                  {c.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--moss)] shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[var(--ink-line-strong)] shrink-0" />
                  )}
                  <span className={c.passed ? "" : "text-[var(--bark-soft)]"}>
                    {c.label}
                  </span>
                </li>
              ))}
            </ul>

            {validation.passed && hasNextLevel && onNextLevel && (
              <button
                onClick={onNextLevel}
                className="w-full mt-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[var(--moss)] hover:bg-[var(--moss-deep)] text-[var(--paper)] text-xs font-medium transition-colors cursor-pointer"
              >
                <span>Next stop on the trail</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
