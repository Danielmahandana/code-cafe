export type ChapterId = "sticky-notes" | "calling-orders" | "rush-hour" | "recipe-cards";

export type StageMode = "watch" | "tweak" | "fill-blank" | "write";

export interface StickyNote {
  name: string;
  value: string;
  previousValue?: string;
  changed?: boolean;
}

export interface RecipeCardState {
  name: string;
  calledFromLine?: number;
  currentLine: number;
  locals: Record<string, string>;
}

export interface CafeError {
  type: string;
  message: string;
  line?: number;
}

export interface CafeStep {
  stepIndex: number;
  line: number;
  event: "line" | "call" | "return" | "exception";
  notes: Record<string, StickyNote>;
  recipeCard?: RecipeCardState | null;
  receipt: string[];
  cups: string[];
  narration: string;
  error?: CafeError;
}

export interface TweakSlot {
  id: string;
  placeholder: string; // e.g. "__DRINK__" in template
  defaultValue: string;
  options: Array<{ label: string; codeValue: string }>;
}

export interface BlankSlot {
  id: string;
  placeholder: string; // e.g. "__BLANK_1__"
  choices: string[];
}

export interface LevelValidation {
  passed: boolean;
  receiptSummary: string[];
  feedback: string;
}

export interface CafeLevel {
  id: string;
  chapterId: ChapterId;
  order: number;
  title: string;
  mode: StageMode;
  customerOrder: string; // Handwritten speech bubble
  instruction: string; // Short 1-line goal
  codeTemplate: string; // Used for watch/tweak/fill-blank, or starter code for write
  tweakSlot?: TweakSlot;
  blankSlot?: BlankSlot;
  hint: string;
  validate: (steps: CafeStep[], code: string) => LevelValidation;
}

export interface ChapterDef {
  id: ChapterId;
  number: number;
  title: string;
  concept: string;
  description: string;
}

export interface FriendlyCafeError {
  headline: string;
  tip: string;
  raw: string;
  line?: number;
}
