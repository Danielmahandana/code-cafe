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
  {
    id: "smart-counter",
    number: 5,
    title: "Smart Counter",
    concept: "if/else & try/except",
    description: "Make decisions on the fly and catch mishaps without crashing the shift.",
  },
  {
    id: "queue-and-menu",
    number: 6,
    title: "Queue & Menu Book",
    concept: "Lists, Queues & Dicts",
    description: "Serve customers in line (FIFO) and look up prices instantly in a menu map.",
  },
  {
    id: "cup-blueprints",
    number: 7,
    title: "Cup Blueprints",
    concept: "Classes & OOP",
    description: "Design reusable Drink blueprints that bundle data and actions together.",
  },
  {
    id: "stacks-and-recursion",
    number: 8,
    title: "Stacks & Echoes",
    concept: "Stacks (LIFO) & Recursion",
    description: "Grab the top cup off a stack and watch a recipe call itself to count down.",
  },
];

function lastStep(steps: CafeStep[]): CafeStep | undefined {
  return steps.length > 0 ? steps[steps.length - 1] : undefined;
}

function hasError(steps: CafeStep[]): boolean {
  return steps.some((s) => Boolean(s.error));
}

export const CAFE_LEVELS: CafeLevel[] = [
  // =========================================================================
  // CHAPTER 1: STICKY NOTES (Watch → Type One Word → Write Yourself)
  // =========================================================================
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
    title: "Type Your First Value",
    mode: "type-blank",
    customerOrder: "Actually, make that a matcha!",
    instruction: "Type matcha inside the quotes on line 2, then step through the order.",
    codeTemplate: `drink = "tea"
drink = __TYPE_1__
serve(drink)`,
    typeBlankSlot: {
      id: "drink-word",
      placeholder: "__TYPE_1__",
      inputPlaceholder: "matcha",
      wrapInQuotes: true,
    },
    hint: "Click the dashed box on line 2, type matcha, and press Step Next!",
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
          : 'The customer asked for "matcha" — type matcha in the box on line 2!',
      };
    },
  },
  {
    id: "c1-l3",
    chapterId: "sticky-notes",
    order: 3,
    title: "Write Your First Order",
    mode: "write",
    customerOrder: "One chai, please!",
    instruction: 'Type 2 lines of Python yourself: save "chai" on a `drink` sticky note, then call `serve(drink)`.',
    codeTemplate: `# 1. Save "chai" to a variable called drink
# 2. Call serve(drink)
`,
    commandChips: ['drink = "chai"', "serve(drink)"],
    hint: 'Type `drink = "chai"` on line 1, and `serve(drink)` on line 2 (or tap the chips below the editor!).',
    validate: (steps, code) => {
      const end = lastStep(steps);
      const usedVar = /\bdrink\s*=/.test(code);
      const ok = !hasError(steps) && usedVar && Boolean(end?.cups.includes("chai"));
      return {
        passed: ok,
        receiptSummary: [
          "You typed real Python from scratch!",
          'drink = "chai" pinned your sticky note',
          "serve(drink) served a fresh chai",
        ],
        feedback: ok
          ? "Served!"
          : 'Make sure you set `drink = "chai"` and call `serve(drink)`.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 2: CALLING ORDERS (Fill-Blank → Write Yourself)
  // =========================================================================
  {
    id: "c2-l1",
    chapterId: "calling-orders",
    order: 4,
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
    order: 5,
    title: "Ring It Up Yourself",
    mode: "write",
    customerOrder: "3 espressos at $4 each, please!",
    instruction: 'Type your own lines: set `cups = 3`, `total = cups * 4`, `print(total)`, and `serve("espresso")`.',
    codeTemplate: `cups = 3
# Calculate total = cups * 4, print(total), and serve("espresso")
`,
    commandChips: ["total = cups * 4", "print(total)", 'serve("espresso")'],
    hint: 'Add `total = cups * 4`, then `print(total)`, then `serve("espresso")`.',
    validate: (steps) => {
      const end = lastStep(steps);
      const printed = (end?.receipt ?? []).some((r) => r.includes("12"));
      const served = Boolean(end?.cups.includes("espresso"));
      const ok = !hasError(steps) && printed && served;
      return {
        passed: ok,
        receiptSummary: [
          "You wrote math + print from scratch!",
          "total = cups * 4 computed 12",
          "Receipt printed 12 and espresso was served",
        ],
        feedback: ok
          ? "Served!"
          : 'Make sure the receipt prints `12` and you call `serve("espresso")`.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 3: RUSH HOUR (Watch → Type Number → Write Loop Yourself)
  // =========================================================================
  {
    id: "c3-l1",
    chapterId: "rush-hour",
    order: 6,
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
    order: 7,
    title: "Table for Four",
    mode: "type-blank",
    customerOrder: "Make that 4 lattes, please!",
    instruction: "Type the number 4 inside `range(...)` so the loop serves 4 lattes.",
    codeTemplate: `for cup in range(__COUNT__):
    serve("latte")`,
    typeBlankSlot: {
      id: "loop-count",
      placeholder: "__COUNT__",
      inputPlaceholder: "4",
      wrapInQuotes: false,
    },
    hint: "Click the dashed box inside `range(...)` and type `4`.",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && (end?.cups.length ?? 0) === 4;
      return {
        passed: ok,
        receiptSummary: [
          "Typed 4 inside range(4)",
          "Counter Badge ticked 1 → 2 → 3 → 4",
          "4 lattes slid onto the tray",
        ],
        feedback: ok ? "Served!" : "The table ordered 4 lattes — type `4` inside `range(...)`!",
      };
    },
  },
  {
    id: "c3-l3",
    chapterId: "rush-hour",
    order: 8,
    title: "Write Your Own Loop",
    mode: "write",
    customerOrder: "5 teas for the book club!",
    instruction: 'Write a `for` loop with `range(5)` that calls `serve("tea")` (remember the colon `:` and 4 spaces!).',
    codeTemplate: `# Write a for loop that serves "tea" 5 times
`,
    commandChips: ["for cup in range(5):", '    serve("tea")'],
    hint: 'Line 1: `for cup in range(5):` and Line 2 (indented 4 spaces): `    serve("tea")`.',
    validate: (steps, code) => {
      const end = lastStep(steps);
      const usedFor = /\bfor\b/.test(code);
      const ok = !hasError(steps) && usedFor && (end?.cups.length ?? 0) === 5;
      return {
        passed: ok,
        receiptSummary: [
          "You wrote a Python for-loop from scratch!",
          "range(5) repeated the indented line 5 times",
          "5 fresh teas served to the book club",
        ],
        feedback: ok
          ? "Served!"
          : 'Use a `for` loop with `range(5)` to serve 5 `"tea"` cups.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 4: RECIPE CARDS (Fill-Blank → Write Function Yourself)
  // =========================================================================
  {
    id: "c4-l1",
    chapterId: "recipe-cards",
    order: 9,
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
    order: 10,
    title: "Your Signature Drink",
    mode: "write",
    customerOrder: "Surprise me with your house mocha!",
    instruction: 'Define `def make_mocha():` with `brew_espresso()` and `serve("mocha")`, then call `make_mocha()`.',
    codeTemplate: `# Define your make_mocha() recipe card, then call it below:
`,
    commandChips: [
      "def make_mocha():",
      "    brew_espresso()",
      '    serve("mocha")',
      "make_mocha()",
    ],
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

  // =========================================================================
  // CHAPTER 5: SMART COUNTER (if/else & try/except)
  // =========================================================================
  {
    id: "c5-l1",
    chapterId: "smart-counter",
    order: 11,
    title: "Iced or Hot?",
    mode: "fill-blank",
    customerOrder: "It's hot outside — iced coffee please!",
    instruction: "Fill in the blank so the counter checks `if is_iced:` and serves an iced coffee.",
    codeTemplate: `is_iced = True
if __BLANK_1__:
    serve("iced coffee")
else:
    serve("hot coffee")`,
    blankSlot: {
      id: "cond1",
      placeholder: "__BLANK_1__",
      choices: ["is_iced", "False", 'drink == "tea"'],
    },
    hint: "Pick `is_iced` so Python sees `True` and enters the `if` branch!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && Boolean(end?.cups.includes("iced coffee"));
      return {
        passed: ok,
        receiptSummary: [
          "is_iced = True stored a boolean (True/False)",
          "if is_iced: chose the iced branch",
          "Python skipped the else branch completely",
        ],
        feedback: ok ? "Served!" : "Pick `is_iced` to serve the iced coffee.",
      };
    },
  },
  {
    id: "c5-l2",
    chapterId: "smart-counter",
    order: 12,
    title: "Catch the Spill",
    mode: "write",
    customerOrder: "Split my $12 tab by 0 people... wait, don't crash!",
    instruction: 'Wrap `12 / 0` in `try:` and `except:` so Python prints `"Cannot split by zero"` and still serves `"water"`.',
    codeTemplate: `# Use try / except to catch the error safely:
try:
    share = 12 / 0
except:
    # Print a friendly message and serve("water")
`,
    commandChips: ['    print("Cannot split by zero")', '    serve("water")'],
    hint: 'Inside `except:`, add `    print("Cannot split by zero")` and `    serve("water")`.',
    validate: (steps, code) => {
      const end = lastStep(steps);
      const usedTry = /\btry\s*:/.test(code) && /\bexcept\b/.test(code);
      const printed = (end?.receipt ?? []).length > 0;
      const served = Boolean(end?.cups.includes("water"));
      const ok = !hasError(steps) && usedTry && printed && served;
      return {
        passed: ok,
        receiptSummary: [
          "try / except caught ZeroDivisionError safely",
          "The cafe kept running without crashing",
          'Printed a message and served "water"',
        ],
        feedback: ok
          ? "Served!"
          : 'Inside `except:`, print a message and call `serve("water")`.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 6: QUEUE & MENU BOOK (Lists/Queues & Dicts/Hash Maps)
  // =========================================================================
  {
    id: "c6-l1",
    chapterId: "queue-and-menu",
    order: 13,
    title: "Menu Book Lookup",
    mode: "type-blank",
    customerOrder: "How much is a latte?",
    instruction: 'Type `latte` inside `prices["..."]` to look up the price instantly from the dictionary.',
    codeTemplate: `prices = {"tea": 3, "latte": 5, "mocha": 6}
cost = prices[__TYPE_1__]
print("Price:", cost)
serve("latte")`,
    typeBlankSlot: {
      id: "dict-key",
      placeholder: "__TYPE_1__",
      inputPlaceholder: "latte",
      wrapInQuotes: true,
    },
    hint: "Type `latte` inside the box so Python looks up `prices[\"latte\"]` → `5`.",
    validate: (steps) => {
      const end = lastStep(steps);
      const printed = (end?.receipt ?? []).some((r) => r.includes("5"));
      const ok = !hasError(steps) && printed;
      return {
        passed: ok,
        receiptSummary: [
          "prices is a dictionary (Hash Map) of key → value pairs",
          'prices["latte"] looked up 5 instantly',
          "Receipt printed Price: 5",
        ],
        feedback: ok ? "Served!" : "Type `latte` in the box to look up its price (5).",
      };
    },
  },
  {
    id: "c6-l2",
    chapterId: "queue-and-menu",
    order: 14,
    title: "Serve the Line (FIFO)",
    mode: "write",
    customerOrder: "First come, first served — clear the line!",
    instruction: "Loop through `queue` (or pop from the front with `queue.pop(0)`) to serve both drinks in order.",
    codeTemplate: `queue = ["espresso", "latte"]
# Serve every drink in queue in order:
`,
    commandChips: ["for drink in queue:", "    serve(drink)"],
    hint: "Use `for drink in queue:` followed by `    serve(drink)` to serve each customer in line!",
    validate: (steps) => {
      const end = lastStep(steps);
      const cups = end?.cups ?? [];
      const ok = !hasError(steps) && cups[0] === "espresso" && cups[1] === "latte";
      return {
        passed: ok,
        receiptSummary: [
          "Queues follow FIFO: First-In, First-Out",
          "Served espresso first, then latte",
          "You processed a real Python list!",
        ],
        feedback: ok
          ? "Served!"
          : 'Serve `"espresso"` first and `"latte"` second using `queue`.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 7: CUP BLUEPRINTS (OOP: Classes, Attributes & Methods)
  // =========================================================================
  {
    id: "c7-l1",
    chapterId: "cup-blueprints",
    order: 15,
    title: "Your First Blueprint",
    mode: "watch",
    customerOrder: "One large cold brew, built from a blueprint!",
    instruction: "Watch how a `class Drink` blueprint bundles `name` and `make()` into one reusable object.",
    codeTemplate: `class Drink:
    def __init__(self, name):
        self.name = name
    def make(self):
        serve(self.name)

order = Drink("cold brew")
order.make()`,
    hint: "Press Step Next to watch `Drink(\"cold brew\")` create an object and call `.make()`!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && Boolean(end?.cups.includes("cold brew"));
      return {
        passed: ok,
        receiptSummary: [
          "class Drink defined a reusable blueprint",
          "self.name bundled the drink's data inside the object",
          "order.make() ran the object's built-in method",
        ],
        feedback: ok ? "Served!" : "Keep stepping to watch `order.make()` serve the drink.",
      };
    },
  },
  {
    id: "c7-l2",
    chapterId: "cup-blueprints",
    order: 16,
    title: "Build Your Own Object",
    mode: "write",
    customerOrder: "Use the Drink blueprint to serve a flat white!",
    instruction: 'Create `cup = Drink("flat white")` and call `cup.make()` to serve it.',
    codeTemplate: `class Drink:
    def __init__(self, name):
        self.name = name
    def make(self):
        serve(self.name)

# Create a Drink("flat white") object and call .make():
`,
    commandChips: ['cup = Drink("flat white")', "cup.make()"],
    hint: 'Add `cup = Drink("flat white")` and `cup.make()` at the bottom.',
    validate: (steps, code) => {
      const end = lastStep(steps);
      const usedClass = /Drink\(/.test(code);
      const ok = !hasError(steps) && usedClass && Boolean(end?.cups.includes("flat white"));
      return {
        passed: ok,
        receiptSummary: [
          "You created your own object from a Python class!",
          "cup.make() used encapsulation to serve itself",
          "OOP blueprints make complex menus easy to scale",
        ],
        feedback: ok
          ? "Served!"
          : 'Create `cup = Drink("flat white")` and call `cup.make()`.',
      };
    },
  },

  // =========================================================================
  // CHAPTER 8: STACKS & ECHOES (LIFO Stack & Recursion)
  // =========================================================================
  {
    id: "c8-l1",
    chapterId: "stacks-and-recursion",
    order: 17,
    title: "The Recursive Countdown",
    mode: "watch",
    customerOrder: "3-shot espresso countdown!",
    instruction: "Watch a recursive function call itself (`countdown(n - 1)`) until it hits the base case `0`.",
    codeTemplate: `def countdown(n):
    if n == 0:
        serve("triple espresso")
        return
    print("Shot", n)
    countdown(n - 1)

countdown(2)`,
    hint: "Press Step Next and watch `countdown` call itself with `2`, then `1`, then `0`!",
    validate: (steps) => {
      const end = lastStep(steps);
      const ok = !hasError(steps) && Boolean(end?.cups.includes("triple espresso"));
      return {
        passed: ok,
        receiptSummary: [
          "Recursion is a function calling itself",
          "if n == 0: is the base case that stops the echo",
          "Each call solved a smaller step until done",
        ],
        feedback: ok ? "Served!" : "Keep stepping until the base case serves the espresso!",
      };
    },
  },
  {
    id: "c8-l2",
    chapterId: "stacks-and-recursion",
    order: 18,
    title: "Pop the Top Cup (LIFO)",
    mode: "write",
    customerOrder: "Grab the top cup off the stack and serve it!",
    instruction: "Use `top = stack.pop()` to grab the last cup placed on the stack, then call `serve(top)`.",
    codeTemplate: `stack = ["small", "medium", "large"]
# Pop the top cup off the stack and serve it:
`,
    commandChips: ["top = stack.pop()", "serve(top)"],
    hint: "Type `top = stack.pop()` and `serve(top)` — LIFO means `\"large\"` comes off first!",
    validate: (steps, code) => {
      const end = lastStep(steps);
      const usedPop = /\.pop\(\)/.test(code);
      const ok = !hasError(steps) && usedPop && Boolean(end?.cups.includes("large"));
      return {
        passed: ok,
        receiptSummary: [
          "Stacks follow LIFO: Last-In, First-Out",
          'stack.pop() removed "large" from the top',
          "You mastered Python fundamentals, OOP & Data Structures!",
        ],
        feedback: ok
          ? "Served!"
          : 'Call `top = stack.pop()` and `serve(top)` to serve `"large"`.',
      };
    },
  },
];

export const SANDBOX_LEVEL: CafeLevel = {
  id: "free-brew",
  chapterId: "recipe-cards",
  order: 0,
  title: "Free Brew Sandbox",
  mode: "sandbox",
  customerOrder: "Barista's choice — invent anything!",
  instruction: "Experiment freely with variables, print(), for loops, and your own recipe cards.",
  codeTemplate: `# Free Brew! Try inventing your own drink menu:
def make_special():
    brew_espresso()
    add_milk()
    serve("caramel latte")

print("Welcome to CodeCafe!")
for i in range(2):
    make_special()
`,
  commandChips: [
    'drink = "matcha"',
    'serve("latte")',
    'print("Order up!")',
    "for cup in range(3):",
    "def make_drink():",
  ],
  hint: "Try changing the drink name, adding a loop, or writing a new recipe card!",
  validate: () => ({
    passed: false,
    receiptSummary: [],
    feedback: "",
  }),
};

export function getCafeLevel(id: string): CafeLevel {
  if (id === "free-brew") return SANDBOX_LEVEL;
  return CAFE_LEVELS.find((l) => l.id === id) ?? CAFE_LEVELS[0];
}

export function getChapter(id: string): ChapterDef {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}
