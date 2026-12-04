import { CafeLevel, CafeStep, ChapterDef } from "@/lib/codecafe/types";

export const CHAPTERS: ChapterDef[] = [
  {
    id: "sticky-notes",
    number: 1,
    title: "Sticky Notes",
    concept: "Variables",
    description: "Pin drinks and sugar counts onto sticky notes at the counter.",
  },
  {
    id: "calling-orders",
    number: 2,
    title: "Calling Orders",
    concept: "print() & Math",
    description: "Ring up the bill and print tickets on the receipt printer.",
  },
  {
    id: "rush-hour",
    number: 3,
    title: "Rush Hour",
    concept: "for Loops",
    description: "Serve a whole group in a row without repeating yourself.",
  },
  {
    id: "recipe-cards",
    number: 4,
    title: "Recipe Cards",
    concept: "Functions (def)",
    description: "Write a recipe card once and reuse it whenever a customer orders.",
  },
];

function lastStep(steps: CafeStep[]): CafeStep | undefined {
  return steps.length > 0 ? steps[steps.length - 1] : undefined;
}

function hasError(steps: CafeStep[]): boolean {
  return steps.some((s) => Boolean(s.error));
}

export const CAFE_LEVELS: CafeLevel[] = [
  // CHAPTER 1: STICKY NOTES
  {
    id: "c1-l1",
    chapterId: "sticky-notes",
    order: 1,
    title: "Your First Sticky Note",
    mode: "watch",
    customerOrder: "One latte with 2 sugars, please!",
    instruction: "No typing yet — just click Step Next to watch Python pin sticky notes and serve the drink.",
    codeTemplate: `drink = "latte"
sugar = 2
serve(drink)`,
    hint: "Just press the big orange Step Next button until the latte slides onto the counter!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && Boolean(end?.cups.includes("latte"));
      return {
        passed: ok,
        receiptSummary: [
          'drink = "latte" pinned a text sticky note',
          "sugar = 2 pinned a number sticky note",
          "serve(drink) read the note and served a latte",
        ],
        feedback: ok ? "Served!" : "Keep stepping to the end of the ticket.",
      };
    },
  },
  {
    id: "c1-l2",
    chapterId: "sticky-notes",
    order: 2,
    title: "Swap the Drink",
    mode: "tweak",
    customerOrder: "Actually, make that a matcha!",
    instruction: 'Tap the peach pill to change "tea" to "matcha", then step through the order.',
    codeTemplate: `drink = "tea"
drink = __DRINK__
serve(drink)`,
    tweakSlot: {
      id: "drink",
      placeholder: "__DRINK__",
      defaultValue: '"tea"',
      options: [
        { label: '"tea"', codeValue: '"tea"' },
        { label: '"matcha"', codeValue: '"matcha"' },
        { label: '"espresso"', codeValue: '"espresso"' },
      ],
    },
    hint: 'Click the peach pill on line 2 and pick "matcha" so Python crosses out "tea" and writes "matcha".',
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && Boolean(end?.cups.includes("matcha"));
      return {
        passed: ok,
        receiptSummary: [
          'Line 1 pinned "tea" on the drink note',
          'Line 2 crossed out "tea" and wrote "matcha"',
          "serve(drink) always uses the latest note",
        ],
        feedback: ok
          ? "Served!"
          : 'The customer asked for "matcha" — tap the peach pill on line 2 to swap it!',
      };
    },
  },

  // CHAPTER 2: CALLING ORDERS
  {
    id: "c2-l1",
    chapterId: "calling-orders",
    order: 3,
    title: "Print the Receipt",
    mode: "fill-blank",
    customerOrder: "Two cappuccinos — what's my total?",
    instruction: "Tap a chip to fill the blank so the receipt prints the total (`cups * 5`).",
    codeTemplate: `cups = 2
total = cups * 5
print("Total:", __BLANK_1__)
serve("cappuccino")`,
    blankSlot: {
      id: "blank1",
      placeholder: "__BLANK_1__",
      choices: ["total", "cups", '"tea"'],
    },
    hint: "We calculated `total = cups * 5` on line 2 — put `total` inside `print()`!",
    validate: (steps) => {
      const end = lastStep(steps);
      const printed = (end?.receipt ?? []).some((r) => r.includes("10"));
      const ok = !hasError(steps) && printed;
      return {
        passed: ok,
        receiptSummary: [
          "cups * 5 did the math right inside Python",
          'print("Total:", total) printed to the receipt',
          "Receipt showed Total: 10",
        ],
        feedback: ok
          ? "Served!"
          : "Pick `total` for the blank so the receipt prints 10.",
      };
    },
  },
  {
    id: "c2-l2",
    chapterId: "calling-orders",
    order: 4,
    title: "Ring It Up Yourself",
    mode: "write",
    customerOrder: "3 espressos at $4 each, please!",
    instruction: 'Type your own lines: set `cups = 3`, calculate `total = cups * 4`, `print(total)`, and `serve("espresso")`.',
    codeTemplate: `cups = 3
total = cups * 4
print(total)
serve("espresso")`,
    hint: 'Make sure you have `total = cups * 4`, `print(total)`, and `serve("espresso")`.',
    validate: (steps) => {
      const end = lastStep(steps);
      const printed = (end?.receipt ?? []).some((r) => r.includes("12"));
      const served = Boolean(end?.cups.includes("espresso"));
      const ok = !hasError(steps) && printed && served;
      return {
        passed: ok,
        receiptSummary: [
          "You wrote real Python from scratch!",
          "total = cups * 4 computed 12",
          "Receipt printed 12 and espresso was served",
        ],
        feedback: ok
          ? "Served!"
          : 'Make sure the receipt prints `12` and you call `serve("espresso")`.',
      };
    },
  },

  // CHAPTER 3: RUSH HOUR
  {
    id: "c3-l1",
    chapterId: "rush-hour",
    order: 5,
    title: "Morning Line",
    mode: "watch",
    customerOrder: "3 black coffees for our table!",
    instruction: "Watch how a `for` loop runs the same line 3 times in a row while the Counter Badge ticks up.",
    codeTemplate: `for cup in range(3):
    serve("coffee")`,
    hint: "Press Step Next and watch `cup` count 0, 1, 2 while 3 coffees slide onto the counter!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && (end?.cups.length ?? 0) === 3;
      return {
        passed: ok,
        receiptSummary: [
          "for cup in range(3): repeated 3 times",
          "Indented lines belong inside the loop",
          "3 coffees served with just 2 lines of code",
        ],
        feedback: ok ? "Served!" : "Keep stepping until all 3 coffees are served.",
      };
    },
  },
  {
    id: "c3-l2",
    chapterId: "rush-hour",
    order: 6,
    title: "Table for Four",
    mode: "tweak",
    customerOrder: "Make that 4 lattes, please!",
    instruction: "Tap the peach number pill to change `range(2)` to `range(4)`, then step through the rush.",
    codeTemplate: `for cup in range(__COUNT__):
    serve("latte")`,
    tweakSlot: {
      id: "count",
      placeholder: "__COUNT__",
      defaultValue: "2",
      options: [
        { label: "2", codeValue: "2" },
        { label: "3", codeValue: "3" },
        { label: "4", codeValue: "4" },
      ],
    },
    hint: "Tap the peach pill inside `range(...)` and pick `4`.",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && (end?.cups.length ?? 0) === 4;
      return {
        passed: ok,
        receiptSummary: [
          "Changed range(2) to range(4)",
          "Counter Badge ticked 1 → 2 → 3 → 4",
          "4 lattes slid onto the tray",
        ],
        feedback: ok ? "Served!" : "The table ordered 4 lattes — pick `4` in `range(...)`!",
      };
    },
  },

  // CHAPTER 4: RECIPE CARDS
  {
    id: "c4-l1",
    chapterId: "recipe-cards",
    order: 7,
    title: "Open a Recipe Card",
    mode: "fill-blank",
    customerOrder: "Two house lattes, please!",
    instruction: "Fill in the blank to call `make_latte()` a second time — watch the Recipe Card flip open!",
    codeTemplate: `def make_latte():
    brew_espresso()
    add_milk()
    serve("latte")

make_latte()
__BLANK_1__`,
    blankSlot: {
      id: "call2",
      placeholder: "__BLANK_1__",
      choices: ["make_latte()", 'serve("tea")', "add_milk()"],
    },
    hint: "Pick `make_latte()` so the recipe card runs twice and serves 2 lattes!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && (end?.cups.length ?? 0) === 2;
      return {
        passed: ok,
        receiptSummary: [
          "def make_latte(): saved a reusable recipe card",
          "Each call flipped the card open on the counter",
          "2 lattes served without rewriting the steps",
        ],
        feedback: ok ? "Served!" : "Choose `make_latte()` to serve the second latte.",
      };
    },
  },
  {
    id: "c4-l2",
    chapterId: "recipe-cards",
    order: 8,
    title: "Your Signature Drink",
    mode: "write",
    customerOrder: "Surprise me with your house mocha!",
    instruction: 'Write a recipe card `def make_mocha():` that calls `brew_espresso()` and `serve("mocha")`, then call `make_mocha()`.',
    codeTemplate: `def make_mocha():
    brew_espresso()
    serve("mocha")

make_mocha()`,
    hint: 'Define `def make_mocha():` with indented steps, then call `make_mocha()` at the bottom.',
    validate: (steps, code) => {
      const end = lastStep(steps);
      const hasDef = /\bdef\s+make_mocha\b/.test(code);
      const served = Boolean(end?.cups.includes("mocha"));
      const ok = !hasError(steps) && hasDef && served;
      return {
        passed: ok,
        receiptSummary: [
          "You wrote your very own Python function!",
          "make_mocha() opened, brewed, and served",
          "Shift complete — you're a CodeCafe barista!",
        ],
        feedback: ok
          ? "Served!"
          : 'Make sure you define `def make_mocha():`, call `serve("mocha")`, and call `make_mocha()`.',
      };
    },
  },
];

export function getCafeLevel(id: string): CafeLevel {
  return CAFE_LEVELS.find((l) => l.id === id) ?? CAFE_LEVELS[0];
}

export function getChapter(id: string): ChapterDef {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}
