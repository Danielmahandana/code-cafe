export type WorldId = "storage-bay" | "lines-and-gates" | "loop-track" | "call-stack";

export type Facing = "N" | "E" | "S" | "W";

export interface VariableValue {
  type: string;
  value: string;
  changed?: boolean;
  previousValue?: string;
  heapId?: string;
}

export interface HeapObject {
  id: string;
  type: "list" | "dict" | "set" | "tuple";
  items?: string[];
  entries?: Array<{ key: string; value: string }>;
}

export interface StackFrame {
  funcName: string; // "<module>" for global scope
  lineNo: number;
  locals: Record<string, VariableValue>;
}

export interface CrateState {
  id: string;
  label: string;
  previousLabels?: string[];
  value: string;
  x: number;
  y: number;
}

export interface GateState {
  id: string;
  x: number;
  y: number;
  label: string;
  open: boolean;
}

export interface WorldState {
  botX: number;
  botY: number;
  facing: Facing;
  collected: string[];
  path: Array<{ x: number; y: number }>;
  crates?: CrateState[];
  gates?: GateState[];
  fuel?: number;
  maxFuel?: number;
  packetRoute?: string[];
  signalValue?: string | number | boolean;
  lastAction?: string;
}

export interface TraceError {
  type: string;
  message: string;
  lineNo?: number;
}

export interface TraceStep {
  stepIndex: number;
  event: "line" | "call" | "return" | "exception";
  lineNo: number;
  nextLineNo?: number;
  stack: StackFrame[]; // Ordered bottom (Global) to top (active call)
  heap?: Record<string, HeapObject>;
  stdout: string;
  returnValue?: string;
  error?: TraceError;
  worldState?: WorldState;
}

export interface PredictCheckpoint {
  triggerStepIndex?: number;
  triggerLineNo: number;
  triggerOccurrence?: number; // 1-based occurrence of this line
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LevelGridConfig {
  cols: number;
  rows: number;
  startX: number;
  startY: number;
  startFacing: Facing;
  walls?: Array<{ x: number; y: number }>;
  goals?: Array<{ x: number; y: number; label?: string }>;
  cells?: Array<{ id: string; x: number; y: number }>;
  crates?: CrateState[];
  gates?: GateState[];
  initialFuel?: number;
  maxFuel?: number;
}

export interface LevelValidationResult {
  passed: boolean;
  message: string;
  checks: Array<{ label: string; passed: boolean }>;
}

export interface LevelDef {
  id: string;
  worldId: WorldId;
  order: number;
  title: string;
  subtitle: string;
  concept: string;
  missionBrief: string;
  starterCode: string;
  solutionCode: string;
  allowedApis: Array<{ name: string; signature: string; description: string }>;
  hints: [string, string, string]; // 3-tier hint ladder
  grid: LevelGridConfig;
  checkpoint?: PredictCheckpoint;
  validate: (trace: TraceStep[], code: string) => LevelValidationResult;
}

export interface WorldDef {
  id: WorldId;
  number: number;
  title: string;
  subtitle: string;
  conceptFocus: string;
  accent: "saffron" | "clay" | "moss" | "canopy";
  description: string;
}

export interface FriendlyError {
  title: string;
  explanation: string;
  suggestion: string;
  lineNo?: number;
  rawType: string;
  rawMessage: string;
}

export type PlaybackSpeed = "stroll" | "walk" | "run";
