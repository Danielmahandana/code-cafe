export type ChapterId =
  | "sticky-notes"
  | "calling-orders"
  | "rush-hour"
  | "recipe-cards"
  | "smart-counter"
  | "queue-and-menu"
  | "cup-blueprints"
  | "stacks-and-recursion";

export type StageMode = "watch" | "tweak" | "type-blank" | "fill-blank" | "write" | "sandbox";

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
  placeholder: string;
  defaultValue: string;
  options: Array<{ label: string; codeValue: string }>;
}

export interface TypeBlankSlot {
  id: string;
  placeholder: string;
  inputPlaceholder: string; // e.g. "matcha" or "4"
  wrapInQuotes?: boolean;
}

export interface BlankSlot {
  id: string;
  placeholder: string;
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
  customerOrder: string;
  instruction: string;
  codeTemplate: string;
  tweakSlot?: TweakSlot;
  typeBlankSlot?: TypeBlankSlot;
  blankSlot?: BlankSlot;
  commandChips?: string[];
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
