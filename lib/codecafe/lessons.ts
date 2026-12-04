import { ChapterId } from "@/lib/codecafe/types";

export interface LessonExampleLine {
  code: string;
  callout: string;
}

export interface ChapterLesson {
  chapterId: ChapterId;
  headline: string;
  analogy: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleLines: LessonExampleLine[];
  howToPlay: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterQuiz {
  chapterId: ChapterId;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

export const CHAPTER_LESSONS: Record<ChapterId, ChapterLesson> = {
  "sticky-notes": {
    chapterId: "sticky-notes",
    headline: "Variables are just Sticky Notes.",
    analogy:
      "When a barista takes an order, they scribble it on a sticky note so they don't forget. In Python, a variable works the exact same way: you give a note a name, use `=`, and write a value on it.",
    keyPoints: [
      'Words (text) always go inside quotes, like `"latte"`.',
      "Numbers don't need quotes, like `2`.",
      "If you write a new value to the same name, Python crosses out the old one and keeps the new one.",
    ],
    exampleTitle: "How a Sticky Note looks in Python",
    exampleLines: [
      { code: 'drink = "latte"', callout: 'Creates a note named drink with "latte"' },
      { code: "sugar = 2", callout: "Creates a note named sugar with 2" },
      { code: "serve(drink)", callout: "Reads the drink note and serves it!" },
    ],
    howToPlay:
      "In Order #01, you won't type anything yet — just click the big orange Step Next button to watch Python run one line at a time.",
  },
  "calling-orders": {
    chapterId: "calling-orders",
    headline: "Printing receipts & doing quick math.",
    analogy:
      "Python has a built-in calculator and a receipt printer. You can multiply numbers with `*` and send any message or sticky note to the receipt using `print(...)`.",
    keyPoints: [
      "`*` means multiply (so `2 * 5` becomes `10`).",
      "`print(...)` prints whatever you put inside the parentheses onto the receipt.",
      "You can mix text and sticky notes in one print: `print(\"Total:\", total)`.",
    ],
    exampleTitle: "Calculating & printing a bill",
    exampleLines: [
      { code: "cups = 2", callout: "Saves 2 on a sticky note" },
      { code: "total = cups * 5", callout: "Multiplies 2 × 5 and saves 10" },
      { code: 'print("Total:", total)', callout: 'Prints "Total: 10" on the receipt' },
    ],
    howToPlay:
      "First you'll snap one missing piece into a blank, then you'll type your own 4-line order!",
  },
  "rush-hour": {
    chapterId: "rush-hour",
    headline: "Loops repeat an order automatically.",
    analogy:
      "When a table of 4 orders coffee, you don't want to write `serve(\"coffee\")` four times. A `for` loop tells Python: repeat these indented steps this many times.",
    keyPoints: [
      "`for cup in range(3):` repeats 3 times (remember the colon `:` at the end!).",
      "The spaces at the start of the next line (indentation) tell Python what's inside the loop.",
      "Change the number inside `range(...)` to change how many times it repeats.",
    ],
    exampleTitle: "Serving 3 coffees in 2 lines",
    exampleLines: [
      { code: "for cup in range(3):", callout: "Repeat 3 times (ends with a colon :)" },
      { code: '    serve("coffee")', callout: "Indented 4 spaces — runs every time!" },
    ],
    howToPlay:
      "Watch the Counter Badge tick 1 → 2 → 3 in Order #05, then tweak the loop count for a bigger table!",
  },
  "recipe-cards": {
    chapterId: "recipe-cards",
    headline: "Functions are reusable Recipe Cards.",
    analogy:
      "A latte takes multiple steps: brew espresso, add milk, serve. Instead of writing those 3 lines every time, you write them once on a Recipe Card using `def`, and call it by name whenever you need it.",
    keyPoints: [
      "`def make_latte():` creates the recipe card — it doesn't run yet!",
      "All the steps inside the recipe card are indented by 4 spaces.",
      "Writing `make_latte()` later opens the card, runs its steps, and tucks it away.",
    ],
    exampleTitle: "Defining and using a Recipe Card",
    exampleLines: [
      { code: "def make_latte():", callout: "Saves a new recipe card" },
      { code: "    brew_espresso()", callout: "Step 1 inside the card" },
      { code: '    serve("latte")', callout: "Step 2 inside the card" },
      { code: "make_latte()", callout: "Calls the recipe card to actually make it!" },
    ],
    howToPlay:
      "Fill in a recipe call first, then write your very own signature drink function from scratch!",
  },
  "smart-counter": {
    chapterId: "smart-counter",
    headline: "Decisions (if/else) & Safety Nets (try/except).",
    analogy:
      "A smart barista checks if a customer wants iced or hot (`if / else`), and if something unexpected happens — like dividing by zero — a `try / except` safety net catches it so the shop never crashes.",
    keyPoints: [
      "`if` checks a `True` or `False` condition; `else` runs when it's `False`.",
      "`try:` runs risky code, and `except:` catches any error gracefully.",
      "Both `if`, `else`, `try`, and `except` end with a colon `:` and indent their body.",
    ],
    exampleTitle: "Choosing a branch & catching errors",
    exampleLines: [
      { code: "if is_iced:", callout: "Only runs when is_iced is True" },
      { code: '    serve("iced coffee")', callout: "Indented inside the if branch" },
      { code: "try: ...", callout: "Safety net so errors don't crash the app" },
    ],
    howToPlay:
      "First pick the right condition for an iced order, then write a `try / except` safety net yourself!",
  },
  "queue-and-menu": {
    chapterId: "queue-and-menu",
    headline: "Queues (Lines) & Dictionaries (Menu Books).",
    analogy:
      "Data structures are just smart ways to organize things. A **Queue** (list) serves customers First-In, First-Out (FIFO). A **Dictionary** (Hash Map) pairs each drink name with its price for instant lookup.",
    keyPoints: [
      'A list `["espresso", "latte"]` keeps items in order.',
      'A dictionary `{"latte": 5}` maps a key (`"latte"`) directly to a value (`5`).',
      'Look up any price instantly with `prices["latte"]`.',
    ],
    exampleTitle: "Menu Book lookup & serving a line",
    exampleLines: [
      { code: 'prices = {"latte": 5}', callout: "Hash Map: key → value" },
      { code: 'cost = prices["latte"]', callout: "Instant O(1) lookup → 5" },
      { code: "for drink in queue:", callout: "Serves each customer in FIFO order" },
    ],
    howToPlay:
      "Type a key to look up a price in the Menu Book, then write a loop to clear the customer queue!",
  },
  "cup-blueprints": {
    chapterId: "cup-blueprints",
    headline: "Classes are Blueprints for Objects (OOP).",
    analogy:
      "Object-Oriented Programming (OOP) lets you create a `class` blueprint — like `Drink` — that bundles a drink's data (`self.name`) and actions (`make()`) together into one neat package.",
    keyPoints: [
      "`class Drink:` defines a reusable blueprint (not a drink yet!).",
      "`__init__` sets up each new object's data (attributes like `self.name`).",
      "Methods like `order.make()` are functions built right into the object.",
    ],
    exampleTitle: "Building an object from a class",
    exampleLines: [
      { code: "class Drink:", callout: "Defines the blueprint" },
      { code: 'order = Drink("latte")', callout: "Creates a real Drink object" },
      { code: "order.make()", callout: "Runs the object's built-in method" },
    ],
    howToPlay:
      "Watch how a `Drink` object works, then create and serve your own `flat white` object!",
  },
  "stacks-and-recursion": {
    chapterId: "stacks-and-recursion",
    headline: "Stacks (LIFO) & Functions That Call Themselves.",
    analogy:
      "A **Stack** of cups is Last-In, First-Out (LIFO) — you always `.pop()` the top cup first. **Recursion** is when a function calls itself on a smaller problem until it reaches a stopping point (the base case).",
    keyPoints: [
      "`stack.pop()` removes and returns the very last item added to a list.",
      "A recursive function calls itself (`countdown(n - 1)`).",
      "Every recursive function needs a base case (`if n == 0: return`) so it stops!",
    ],
    exampleTitle: "Popping a stack & recursive base case",
    exampleLines: [
      { code: "top = stack.pop()", callout: "LIFO: grabs the last item first" },
      { code: "if n == 0: return", callout: "Base case stops recursion" },
      { code: "countdown(n - 1)", callout: "Calls itself with a smaller number" },
    ],
    howToPlay:
      "Watch a recursive countdown brew a triple espresso, then write code to pop the top cup off a stack!",
  },
};

export const CHAPTER_QUIZZES: Record<ChapterId, ChapterQuiz> = {
  "sticky-notes": {
    chapterId: "sticky-notes",
    title: "Sticky Notes Mini-Quiz",
    subtitle: "2 quick questions before Chapter 2",
    questions: [
      {
        id: "q-sn-1",
        prompt: "What will be on the `drink` sticky note after line 2 runs?",
        codeSnippet: 'drink = "tea"\ndrink = "matcha"',
        options: ['"tea"', '"matcha"', 'Both "tea" and "matcha"'],
        correctIndex: 1,
        explanation:
          'Line 2 crosses out "tea" and writes "matcha" onto the same sticky note.',
      },
      {
        id: "q-sn-2",
        prompt: "Which line is valid Python for saving a word on a sticky note?",
        options: ['order = latte', 'order = "latte"', '"order" = latte'],
        correctIndex: 1,
        explanation:
          'Text values like "latte" must be wrapped in quotes, while the variable name (`order`) does not have quotes.',
      },
    ],
  },
  "calling-orders": {
    chapterId: "calling-orders",
    title: "Calling Orders Mini-Quiz",
    subtitle: "2 quick questions before Rush Hour",
    questions: [
      {
        id: "q-co-1",
        prompt: "What will print on the receipt?",
        codeSnippet: "cups = 3\ntotal = cups * 5\nprint(total)",
        options: ["3", "8", "15"],
        correctIndex: 2,
        explanation: "`cups * 5` multiplies 3 × 5 = 15, and `print(total)` prints 15.",
      },
      {
        id: "q-co-2",
        prompt: "Which command sends a line to the receipt printer?",
        options: ["serve()", "print()", "receipt()"],
        correctIndex: 1,
        explanation: "`print(...)` is Python's built-in way to output text or numbers.",
      },
    ],
  },
  "rush-hour": {
    chapterId: "rush-hour",
    title: "Rush Hour Mini-Quiz",
    subtitle: "2 quick questions before Recipe Cards",
    questions: [
      {
        id: "q-rh-1",
        prompt: "How many coffees will this loop serve?",
        codeSnippet: 'for cup in range(4):\n    serve("coffee")',
        options: ["1 coffee", "3 coffees", "4 coffees"],
        correctIndex: 2,
        explanation: "`range(4)` runs the indented line 4 times in a row.",
      },
      {
        id: "q-rh-2",
        prompt: "How does Python know which lines belong inside a `for` loop?",
        options: [
          "They are indented with spaces",
          "They are written in ALL CAPS",
          "They end with a period",
        ],
        correctIndex: 0,
        explanation:
          "Python uses indentation (4 spaces at the start of the line) to group lines inside a loop.",
      },
    ],
  },
  "recipe-cards": {
    chapterId: "recipe-cards",
    title: "Recipe Cards Mini-Quiz",
    subtitle: "Final check to earn your Barista Badge!",
    questions: [
      {
        id: "q-rc-1",
        prompt: "When you write `def make_mocha():`, does it serve a mocha right away?",
        options: [
          "Yes, it runs immediately",
          "No, it just saves the recipe card until you call make_mocha()",
          "Only on Mondays",
        ],
        correctIndex: 1,
        explanation:
          "`def` only defines (saves) the recipe card. The steps run when you call `make_mocha()`.",
      },
      {
        id: "q-rc-2",
        prompt: "How do you run a recipe card named `make_latte`?",
        options: ["def make_latte", "make_latte()", "print(make_latte)"],
        correctIndex: 1,
        explanation:
          "Adding parentheses `()` after the function name calls it and runs its steps!",
      },
    ],
  },
  "smart-counter": {
    chapterId: "smart-counter",
    title: "Smart Counter Mini-Quiz",
    subtitle: "2 quick questions before Queue & Menu Book",
    questions: [
      {
        id: "q-sc-1",
        prompt: "If `is_iced = False`, which branch runs?",
        codeSnippet: 'if is_iced:\n    serve("iced")\nelse:\n    serve("hot")',
        options: ['serve("iced")', 'serve("hot")', "Both run"],
        correctIndex: 1,
        explanation: "When the `if` condition is `False`, Python skips it and runs `else:`.",
      },
      {
        id: "q-sc-2",
        prompt: "Why do programmers use `try / except`?",
        options: [
          "To make loops run faster",
          "To catch runtime errors gracefully without crashing",
          "To create sticky notes",
        ],
        correctIndex: 1,
        explanation: "`try / except` handles unexpected errors safely so your program stays running.",
      },
    ],
  },
  "queue-and-menu": {
    chapterId: "queue-and-menu",
    title: "Queue & Menu Book Mini-Quiz",
    subtitle: "2 quick questions before Cup Blueprints",
    questions: [
      {
        id: "q-qm-1",
        prompt: "What does FIFO (Queue) stand for?",
        options: [
          "First-In, First-Out",
          "Fast-In, Fast-Out",
          "Final-Item, First-Order",
        ],
        correctIndex: 0,
        explanation: "Like a coffee shop line, the first customer in is the first customer served!",
      },
      {
        id: "q-qm-2",
        prompt: 'What does `prices["mocha"]` return for `prices = {"tea": 3, "mocha": 6}`?',
        options: ["3", "6", '"mocha"'],
        correctIndex: 1,
        explanation: 'Dictionaries map keys directly to values, so `"mocha"` returns `6`.',
      },
    ],
  },
  "cup-blueprints": {
    chapterId: "cup-blueprints",
    title: "Cup Blueprints Mini-Quiz",
    subtitle: "2 quick questions before Stacks & Echoes",
    questions: [
      {
        id: "q-cb-1",
        prompt: "In OOP, what is a `class`?",
        options: [
          "A blueprint used to create objects with data and methods",
          "A type of for loop",
          "A syntax error",
        ],
        correctIndex: 0,
        explanation: "A `class` is a blueprint that bundles attributes (data) and methods (actions).",
      },
      {
        id: "q-cb-2",
        prompt: "How do you create an object from `class Drink`?",
        options: ['Drink("latte")', "def Drink()", "class.Drink()"],
        correctIndex: 0,
        explanation: 'Calling the class name like `Drink("latte")` creates a new Drink object.',
      },
    ],
  },
  "stacks-and-recursion": {
    chapterId: "stacks-and-recursion",
    title: "Stacks & Echoes Mini-Quiz",
    subtitle: "Final check to graduate CodeCafe!",
    questions: [
      {
        id: "q-sr-1",
        prompt: 'For `stack = ["small", "large"]`, what does `stack.pop()` return?',
        options: ['"small"', '"large"', "2"],
        correctIndex: 1,
        explanation: 'Stacks are LIFO (Last-In, First-Out), so `.pop()` grabs `"large"` from the top.',
      },
      {
        id: "q-sr-2",
        prompt: "What stops a recursive function from calling itself forever?",
        options: ["A base case (like `if n == 0: return`)", "A dictionary", "A sticky note"],
        correctIndex: 0,
        explanation: "Every recursive function needs a base case so it knows when to stop!",
      },
    ],
  },
};
