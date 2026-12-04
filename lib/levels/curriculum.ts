import { LevelDef, TraceStep, WorldDef } from "@/lib/types";

export const WORLDS: WorldDef[] = [
  {
    id: "storage-bay",
    number: 1,
    title: "The Storage Bay",
    subtitle: "Variables & Reassignment",
    conceptFocus: "int, str, bool, reassignment & references",
    accent: "saffron",
    description:
      "Label cargo crates, set rover fuel levels, and watch values appear and get crossed out in the Global frame.",
  },
  {
    id: "lines-and-gates",
    number: 2,
    title: "First Lines & Gates",
    subtitle: "Conditionals & Output",
    conceptFocus: "print(), expressions, if / elif / else",
    accent: "clay",
    description:
      "Route packets through laser gates and watch the execution arrow leap over False branches.",
  },
  {
    id: "loop-track",
    number: 3,
    title: "The Loop Track",
    subtitle: "for & while Loops",
    conceptFocus: "for, range(), while, loop counters",
    accent: "moss",
    description:
      "Guide the field rover along dotted trails to gather saffron seed-pods without writing repetitive lines.",
  },
  {
    id: "call-stack",
    number: 4,
    title: "The Call Stack",
    subtitle: "Functions & Scope",
    conceptFocus: "def, parameters, return, local vs. global",
    accent: "canopy",
    description:
      "Compose reusable rover routines and watch local stack frames push, isolate variables, and pop on return.",
  },
];

function getFinalStep(trace: TraceStep[]): TraceStep | undefined {
  return trace.length > 0 ? trace[trace.length - 1] : undefined;
}

function hasError(trace: TraceStep[]): boolean {
  return trace.some((s) => Boolean(s.error));
}

function getGlobalVar(step: TraceStep | undefined, name: string): string | undefined {
  const globalFrame = step?.stack.find((f) => f.funcName === "<module>");
  return globalFrame?.locals[name]?.value;
}

export const LEVELS: LevelDef[] = [
  // =========================================================================
  // WORLD 1: THE STORAGE BAY
  // =========================================================================
  {
    id: "w1-l1",
    worldId: "storage-bay",
    order: 1,
    title: "First Labels",
    subtitle: "Initialize variables & move the rover",
    concept: "Variables (int & str)",
    missionBrief:
      "Create a variable `fuel = 80` and a variable `cargo = \"seeds\"`. Then label crate `A` with `cargo`, set the rover's fuel with `set_fuel(fuel)`, and move 3 tiles to the charging pad.",
    starterCode: `# Initialize your variables
fuel = 40
cargo = "empty"

set_label("A", cargo)
set_fuel(fuel)
move(1)
`,
    solutionCode: `fuel = 80
cargo = "seeds"

set_label("A", cargo)
set_fuel(fuel)
move(3)
`,
    allowedApis: [
      { name: "set_label", signature: 'set_label("A", value)', description: "Writes a label onto a storage crate" },
      { name: "set_fuel", signature: "set_fuel(amount)", description: "Sets the rover's battery gauge" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward by steps tiles" },
    ],
    hints: [
      "Change `fuel` from `40` to `80`, and `cargo` from `\"empty\"` to `\"seeds\"`.",
      "The charging pad is 3 tiles ahead of the rover — change `move(1)` to `move(3)`.",
      "Your final code should have `fuel = 80`, `cargo = \"seeds\"`, and `move(3)`.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 1,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      crates: [{ id: "A", label: "Crate A", value: "", x: 1, y: 0 }],
      initialFuel: 0,
      maxFuel: 100,
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const fuelOk = last?.worldState?.fuel === 80;
      const crateA = last?.worldState?.crates?.find((c) => c.id === "A");
      const crateOk = crateA?.value === "seeds";
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: 'Crate A labeled "seeds"', passed: crateOk },
        { label: "Rover fuel set to 80", passed: fuelOk },
        { label: "Rover reached charging pad (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Storage Bay initialized! Notice how each variable appeared as a labeled box in Global."
          : "Almost there — check the remaining goals below.",
        checks,
      };
    },
  },
  {
    id: "w1-l2",
    worldId: "storage-bay",
    order: 2,
    title: "Crossing Out Old Values",
    subtitle: "Reassigning a variable updates memory in place",
    concept: "Variable Reassignment",
    missionBrief:
      "Crate `B` starts labeled `\"draft\"`. Reassign `status` to `\"ready\"`, update crate `B` again, and increase `steps` by `2` so the rover reaches the pad at tile 4.",
    starterCode: `status = "draft"
set_label("B", status)

# Reassign status to "ready" below:
status = "draft"
set_label("B", status)

steps = 2
# Add 2 more to steps:
steps = steps + 0
move(steps)
`,
    solutionCode: `status = "draft"
set_label("B", status)

status = "ready"
set_label("B", status)

steps = 2
steps = steps + 2
move(steps)
`,
    allowedApis: [
      { name: "set_label", signature: 'set_label("B", value)', description: "Updates a crate's label (crossing out the old one)" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Reassignment overwrites a variable's old value: `status = \"ready\"`.",
      "To add 2 to `steps`, write `steps = steps + 2`.",
      "Watch the Memory pane when you step through — the old value gets crossed out in ink!",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      crates: [{ id: "B", label: "Crate B", value: "", x: 2, y: 0 }],
    },
    checkpoint: {
      triggerLineNo: 8,
      triggerOccurrence: 1,
      question: "After `steps = steps + 2` runs, what will `steps` hold in memory?",
      options: ["2 (unchanged)", "4 (2 + 2)", '"steps + 2"'],
      correctIndex: 1,
      explanation:
        "Python evaluates the right-hand side (`2 + 2 = 4`) first, then crosses out `2` and writes `4` into `steps`.",
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const crateB = last?.worldState?.crates?.find((c) => c.id === "B");
      const crateOk = crateB?.value === "ready" && (crateB?.previousLabels?.length ?? 0) >= 1;
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: 'Crate B relabeled from "draft" to "ready"', passed: crateOk },
        { label: "Rover moved 4 tiles to the pad", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Clean reassignment! Both the crate and the Global frame show the crossed-out history."
          : "Keep going — check the remaining goals.",
        checks,
      };
    },
  },
  {
    id: "w1-l3",
    worldId: "storage-bay",
    order: 3,
    title: "Shared Manifest",
    subtitle: "Lists live on the heap with reference arrows",
    concept: "Lists & References",
    missionBrief:
      "Create a list `manifest = [\"moss\", \"clay\"]` and assign `backup = manifest`. Append `\"fern\"` to `backup`, then label crate `C` with `len(manifest)`.",
    starterCode: `manifest = ["moss", "clay"]
backup = manifest

# Append "fern" to backup:

set_label("C", len(manifest))
move(len(manifest))
`,
    solutionCode: `manifest = ["moss", "clay"]
backup = manifest

backup.append("fern")

set_label("C", len(manifest))
move(len(manifest))
`,
    allowedApis: [
      { name: "list.append", signature: 'backup.append("fern")', description: "Adds an item to the end of a list" },
      { name: "set_label", signature: 'set_label("C", value)', description: "Labels crate C" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Use `backup.append(\"fern\")` to add the third item.",
      "Notice in the Memory pane that `manifest` and `backup` both point to the exact same heap box!",
      "Because they share the same list, `len(manifest)` becomes `3` and moves the rover to tile 3.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 3, y: 2, label: "PAD" }],
      crates: [{ id: "C", label: "Crate C", value: "", x: 2, y: 0 }],
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const crateC = last?.worldState?.crates?.find((c) => c.id === "C");
      const crateOk = crateC?.value === "3";
      const posOk = last?.worldState?.botX === 3 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Crate C labeled with list length 3", passed: crateOk },
        { label: "Rover reached tile 3", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "You saw reference semantics in action — both arrows point to one shared heap list!"
          : "Check the Memory pane to see how `backup` and `manifest` connect.",
        checks,
      };
    },
  },

  // =========================================================================
  // WORLD 2: FIRST LINES & GATES
  // =========================================================================
  {
    id: "w2-l1",
    worldId: "lines-and-gates",
    order: 4,
    title: "The First Laser Gate",
    subtitle: "Open a gate with an if condition",
    concept: "if statements & booleans",
    missionBrief:
      "Check if `charge >= 50`. When it is `True`, call `open_gate(\"G1\")` and print `\"Gate open\"`. Then move 4 tiles through the open gate.",
    starterCode: `charge = 75

# Write an if statement checking charge >= 50:
if charge < 50:
    open_gate("G1")
    print("Gate open")

move(4)
`,
    solutionCode: `charge = 75

if charge >= 50:
    open_gate("G1")
    print("Gate open")

move(4)
`,
    allowedApis: [
      { name: "open_gate", signature: 'open_gate("G1")', description: "Opens laser gate G1 so the rover can pass" },
      { name: "print", signature: 'print("text")', description: "Writes a message to the console" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Right now the condition is `charge < 50`, which is `False` for `75`.",
      "Change `<` to `>=` so the condition becomes `if charge >= 50:`.",
      "Step through the trace to watch the arrow enter the `if` block and swing gate G1 open.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      gates: [{ id: "G1", x: 2, y: 2, label: "G1", open: false }],
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const gateOpen = Boolean(last?.worldState?.gates?.find((g) => g.id === "G1")?.open);
      const printed = (last?.stdout ?? "").includes("Gate open");
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Laser gate G1 opened", passed: gateOpen },
        { label: 'Printed "Gate open"', passed: printed },
        { label: "Rover passed through to (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Gate cleared! You watched Python evaluate the condition and enter the True branch."
          : "The gate is still blocking the rover — check your `if` condition.",
        checks,
      };
    },
  },
  {
    id: "w2-l2",
    worldId: "lines-and-gates",
    order: 5,
    title: "Two-Way Packet Router",
    subtitle: "Branching with if / else",
    concept: "if / else",
    missionBrief:
      "A packet has `priority = 3`. If `priority >= 5`, call `route(\"express\")`; otherwise call `route(\"standard\")` and open gate `G2`, then move 3 tiles.",
    starterCode: `priority = 3

if priority >= 5:
    route("express")
else:
    # Route to "standard" and open gate "G2"
    pass

move(3)
`,
    solutionCode: `priority = 3

if priority >= 5:
    route("express")
else:
    route("standard")
    open_gate("G2")

move(3)
`,
    allowedApis: [
      { name: "route", signature: 'route("standard")', description: "Logs the packet's chosen route" },
      { name: "open_gate", signature: 'open_gate("G2")', description: "Opens gate G2" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Replace `pass` inside the `else:` block with `route(\"standard\")` and `open_gate(\"G2\")`.",
      "Make sure both lines inside `else:` are indented by 4 spaces.",
      "Watch how the execution arrow skips line 4 (`route(\"express\")`) completely!",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 1,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      gates: [{ id: "G2", x: 3, y: 2, label: "G2", open: false }],
    },
    checkpoint: {
      triggerLineNo: 3,
      triggerOccurrence: 1,
      question: "With `priority = 3`, which line will Python jump to after `if priority >= 5:`?",
      options: ['Line 4: route("express")', 'Line 6: the else branch', "Line 9: move(3)"],
      correctIndex: 1,
      explanation:
        "Because `3 >= 5` is `False`, Python skips the `if` body and jumps straight into the `else` branch.",
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const routed = Boolean(last?.worldState?.packetRoute?.includes("standard"));
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: 'Packet routed to "standard"', passed: routed },
        { label: "Rover reached (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Packet routed cleanly! The False branch was skipped without ever running."
          : "Check your `else:` block to make sure both `route` and `open_gate` run.",
        checks,
      };
    },
  },
  {
    id: "w2-l3",
    worldId: "lines-and-gates",
    order: 6,
    title: "Three-Tier Signal",
    subtitle: "Chaining if / elif / else",
    concept: "if / elif / else",
    missionBrief:
      "Set `tier` based on `signal = 65`: `\"high\"` if `signal >= 80`, `\"medium\"` if `signal >= 50`, else `\"low\"`. Open gate `G3` when `tier == \"medium\"` and move 4 tiles.",
    starterCode: `signal = 65
tier = ""

if signal >= 80:
    tier = "high"
# Add elif for signal >= 50 and else for "low":

if tier == "medium":
    open_gate("G3")

move(4)
`,
    solutionCode: `signal = 65
tier = ""

if signal >= 80:
    tier = "high"
elif signal >= 50:
    tier = "medium"
else:
    tier = "low"

if tier == "medium":
    open_gate("G3")

move(4)
`,
    allowedApis: [
      { name: "open_gate", signature: 'open_gate("G3")', description: "Opens gate G3" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Add `elif signal >= 50:` followed by an indented `tier = \"medium\"`.",
      "Add `else:` followed by an indented `tier = \"low\"`.",
      "Because `65 >= 50` is True, `tier` becomes `\"medium\"` and gate G3 opens.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      gates: [{ id: "G3", x: 2, y: 2, label: "G3", open: false }],
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const tierVal = getGlobalVar(last, "tier");
      const tierOk = tierVal === "'medium'" || tierVal === '"medium"';
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: '`tier` set to "medium"', passed: tierOk },
        { label: "Rover reached (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Signal classified! `elif` lets Python test conditions in order and stop at the first True match."
          : "Make sure `elif signal >= 50:` sets `tier = \"medium\"`.",
        checks,
      };
    },
  },

  // =========================================================================
  // WORLD 3: THE LOOP TRACK
  // =========================================================================
  {
    id: "w3-l1",
    worldId: "loop-track",
    order: 7,
    title: "Harvest the Trail",
    subtitle: "Use a for loop with range() to gather seed-pods",
    concept: "for loops & range()",
    missionBrief:
      "There are 4 saffron seed-pods lined up ahead of the rover. Use a `for` loop with `range(4)` to `move()` and `collect()` each one.",
    starterCode: `# Use a for loop to move and collect all 4 seed-pods
for step in range(2):
    move()
    collect()
`,
    solutionCode: `for step in range(4):
    move()
    collect()
`,
    allowedApis: [
      { name: "move", signature: "move()", description: "Moves the rover 1 tile forward" },
      { name: "collect", signature: "collect()", description: "Collects a seed-pod on the current tile" },
    ],
    hints: [
      "Count the seed-pods on the trail — there are 4 of them.",
      "Change `range(2)` to `range(4)` so the loop runs 4 times (`step = 0, 1, 2, 3`).",
      "Scrub the timeline to watch `step` count up in the Global frame on each pass.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      cells: [
        { id: "pod-1", x: 1, y: 2 },
        { id: "pod-2", x: 2, y: 2 },
        { id: "pod-3", x: 3, y: 2 },
        { id: "pod-4", x: 4, y: 2 },
      ],
      goals: [{ x: 4, y: 2, label: "END" }],
    },
    validate: (trace, code) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const usedFor = /\bfor\b/.test(code);
      const collectedAll = (last?.worldState?.collected?.length ?? 0) === 4;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Used a `for` loop", passed: usedFor },
        { label: "Collected all 4 seed-pods", passed: collectedAll },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Trail harvested! Watch how `step` cycled through 0, 1, 2, 3 in memory."
          : "Collect all 4 seed-pods using a `for` loop.",
        checks,
      };
    },
  },
  {
    id: "w3-l2",
    worldId: "loop-track",
    order: 8,
    title: "Around the Bend",
    subtitle: "Accumulate a total while turning a corner",
    concept: "Loop accumulator",
    missionBrief:
      "Move 3 tiles east, turn right, then move 2 tiles south — collecting seed-pods as you go and counting them in `total`.",
    starterCode: `total = 0

for i in range(3):
    move()
    if has_cell():
        collect()
        total = total + 1

turn_right()
# Add a second loop to move 2 tiles south and collect:
`,
    solutionCode: `total = 0

for i in range(3):
    move()
    if has_cell():
        collect()
        total = total + 1

turn_right()
for j in range(2):
    move()
    if has_cell():
        collect()
        total = total + 1
`,
    allowedApis: [
      { name: "move", signature: "move()", description: "Moves 1 tile forward" },
      { name: "turn_right", signature: "turn_right()", description: "Rotates the rover 90° clockwise" },
      { name: "has_cell", signature: "has_cell()", description: "Returns True if a seed-pod is here" },
      { name: "collect", signature: "collect()", description: "Collects the seed-pod" },
    ],
    hints: [
      "After `turn_right()`, the rover faces South (`S`).",
      "Add `for j in range(2):` with `move()`, `if has_cell():`, `collect()`, and `total = total + 1`.",
      "Watch `total` climb from 0 → 1 → 2 → 3 in the Memory pane.",
    ],
    grid: {
      cols: 6,
      rows: 5,
      startX: 1,
      startY: 1,
      startFacing: "E",
      cells: [
        { id: "pod-1", x: 2, y: 1 },
        { id: "pod-2", x: 4, y: 1 },
        { id: "pod-3", x: 4, y: 3 },
      ],
      goals: [{ x: 4, y: 3, label: "PAD" }],
    },
    checkpoint: {
      triggerLineNo: 9,
      triggerOccurrence: 1,
      question: "Right before `turn_right()` runs, what is `total`?",
      options: ["1", "2", "3"],
      correctIndex: 1,
      explanation:
        "On the top row there are 2 seed-pods (at x=2 and x=4), so `total` incremented twice to `2`.",
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const collectedAll = (last?.worldState?.collected?.length ?? 0) === 3;
      const totalOk = getGlobalVar(last, "total") === "3";
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 3;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Collected all 3 seed-pods", passed: collectedAll },
        { label: "`total` equals 3", passed: totalOk },
        { label: "Reached (4, 3)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Corner cleared and all 3 pods tallied!"
          : "Make sure the rover finishes at (4, 3) with all 3 pods collected and `total == 3`.",
        checks,
      };
    },
  },
  {
    id: "w3-l3",
    worldId: "loop-track",
    order: 9,
    title: "Until the Wall",
    subtitle: "Use a while loop to walk until blocked",
    concept: "while loops",
    missionBrief:
      "The corridor length is unknown! Use `while not is_blocked():` to move forward and collect any seed-pods until you reach the stone wall.",
    starterCode: `# Walk forward while the path ahead is not blocked
while not is_blocked():
    move()
    # Collect if there's a cell here:
`,
    solutionCode: `while not is_blocked():
    move()
    if has_cell():
        collect()
`,
    allowedApis: [
      { name: "is_blocked", signature: "is_blocked()", description: "Returns True if a wall or edge is directly ahead" },
      { name: "move", signature: "move()", description: "Moves 1 tile forward" },
      { name: "has_cell", signature: "has_cell()", description: "Returns True if a seed-pod is here" },
      { name: "collect", signature: "collect()", description: "Collects the seed-pod" },
    ],
    hints: [
      "Inside the `while` loop, check `if has_cell():` and call `collect()`.",
      "The loop stops automatically when `is_blocked()` becomes `True` at the wall.",
      "Notice you didn't have to hardcode the number of steps!",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      walls: [{ x: 5, y: 2 }],
      cells: [
        { id: "pod-1", x: 2, y: 2 },
        { id: "pod-2", x: 4, y: 2 },
      ],
      goals: [{ x: 4, y: 2, label: "STOP" }],
    },
    validate: (trace, code) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const usedWhile = /\bwhile\b/.test(code);
      const collectedAll = (last?.worldState?.collected?.length ?? 0) === 2;
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Used a `while` loop", passed: usedWhile },
        { label: "Collected both seed-pods", passed: collectedAll },
        { label: "Stopped cleanly at (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "The `while` loop checked `is_blocked()` on every step and stopped right before the wall."
          : "Collect both seed-pods and stop at the wall using `while`.",
        checks,
      };
    },
  },

  // =========================================================================
  // WORLD 4: THE CALL STACK
  // =========================================================================
  {
    id: "w4-l1",
    worldId: "call-stack",
    order: 10,
    title: "Reusable Step",
    subtitle: "Define and call your first helper function",
    concept: "def & function calls",
    missionBrief:
      "Define a function `step_and_grab()` that calls `move()` and `collect()`. Call it 3 times to gather all three seed-pods and watch the Call Stack push and pop!",
    starterCode: `def step_and_grab():
    move()
    collect()

# Call step_and_grab() 3 times:
step_and_grab()
`,
    solutionCode: `def step_and_grab():
    move()
    collect()

step_and_grab()
step_and_grab()
step_and_grab()
`,
    allowedApis: [
      { name: "move", signature: "move()", description: "Moves 1 tile forward" },
      { name: "collect", signature: "collect()", description: "Collects a seed-pod" },
    ],
    hints: [
      "`def step_and_grab():` only defines the function — it runs when you call `step_and_grab()`.",
      "Add two more calls to `step_and_grab()` (or call it inside `for _ in range(3):`).",
      "Watch the Memory pane: a new `step_and_grab` card pushes onto the stack each time!",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 1,
      startY: 2,
      startFacing: "E",
      cells: [
        { id: "pod-1", x: 2, y: 2 },
        { id: "pod-2", x: 3, y: 2 },
        { id: "pod-3", x: 4, y: 2 },
      ],
      goals: [{ x: 4, y: 2, label: "PAD" }],
    },
    validate: (trace, code) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const hasDef = /\bdef\s+step_and_grab\b/.test(code);
      const sawFrame = trace.some((s) =>
        s.stack.some((f) => f.funcName === "step_and_grab")
      );
      const collectedAll = (last?.worldState?.collected?.length ?? 0) === 3;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Defined `step_and_grab()`", passed: hasDef },
        { label: "Called `step_and_grab()` (pushed stack frame)", passed: sawFrame },
        { label: "Collected all 3 seed-pods", passed: collectedAll },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Each call pushed a fresh frame onto the Call Stack and popped cleanly when done!"
          : "Call `step_and_grab()` enough times to collect all 3 seed-pods.",
        checks,
      };
    },
  },
  {
    id: "w4-l2",
    worldId: "call-stack",
    order: 11,
    title: "Passing Notes",
    subtitle: "Parameters & return values",
    concept: "Parameters & return",
    missionBrief:
      "Write `calc_fuel(distance)` that returns `distance * 15`. Call it with `4`, store the result in `needed`, pass `needed` to `set_fuel()`, and move 4 tiles.",
    starterCode: `def calc_fuel(distance):
    # Return distance * 15
    return 0

needed = calc_fuel(4)
set_fuel(needed)
move(4)
`,
    solutionCode: `def calc_fuel(distance):
    return distance * 15

needed = calc_fuel(4)
set_fuel(needed)
move(4)
`,
    allowedApis: [
      { name: "set_fuel", signature: "set_fuel(amount)", description: "Sets the rover's fuel gauge" },
      { name: "move", signature: "move(steps)", description: "Moves the rover forward" },
    ],
    hints: [
      "Replace `return 0` with `return distance * 15`.",
      "Notice `distance` only exists inside the `calc_fuel` local frame!",
      "When `calc_fuel(4)` returns `60`, that value is handed back to `needed` in Global.",
    ],
    grid: {
      cols: 6,
      rows: 4,
      startX: 0,
      startY: 2,
      startFacing: "E",
      goals: [{ x: 4, y: 2, label: "PAD" }],
      initialFuel: 0,
      maxFuel: 100,
    },
    checkpoint: {
      triggerLineNo: 2,
      triggerOccurrence: 1,
      question: "Where does the variable `distance` live while `calc_fuel(4)` is running?",
      options: [
        "In the Global frame",
        "Inside `calc_fuel`'s local stack frame",
        "It isn't stored in memory",
      ],
      correctIndex: 1,
      explanation:
        "Parameters live inside the function's own local frame and disappear when the function returns.",
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const fuelOk = last?.worldState?.fuel === 60;
      const neededOk = getGlobalVar(last, "needed") === "60";
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 2;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "`needed` received return value 60", passed: neededOk },
        { label: "Rover fuel set to 60", passed: fuelOk },
        { label: "Rover reached (4, 2)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Return value delivered! `calc_fuel` computed 60 in its local frame and handed it back to Global."
          : "Make sure `calc_fuel(distance)` returns `distance * 15`.",
        checks,
      };
    },
  },
  {
    id: "w4-l3",
    worldId: "call-stack",
    order: 12,
    title: "Local vs. Global",
    subtitle: "Nested calls & isolated scopes",
    concept: "Scope isolation",
    missionBrief:
      "Write `march(count)` that moves `count` times and collects any seed-pod on each tile. Call `march(3)`, turn right, then call `march(2)` to reach the final clearing.",
    starterCode: `def march(count):
    for step in range(count):
        move()
        if has_cell():
            collect()

# Call march(3), turn_right(), then march(2):
march(3)
`,
    solutionCode: `def march(count):
    for step in range(count):
        move()
        if has_cell():
            collect()

march(3)
turn_right()
march(2)
`,
    allowedApis: [
      { name: "move", signature: "move()", description: "Moves 1 tile forward" },
      { name: "turn_right", signature: "turn_right()", description: "Rotates 90° clockwise" },
      { name: "has_cell", signature: "has_cell()", description: "Checks for a seed-pod" },
      { name: "collect", signature: "collect()", description: "Collects the seed-pod" },
    ],
    hints: [
      "After `march(3)`, call `turn_right()` so the rover faces South.",
      "Then call `march(2)` to walk 2 tiles south to the final pad.",
      "Watch how each call to `march()` gets its own fresh `count` and `step` in a new stack frame!",
    ],
    grid: {
      cols: 6,
      rows: 5,
      startX: 1,
      startY: 1,
      startFacing: "E",
      cells: [
        { id: "pod-1", x: 3, y: 1 },
        { id: "pod-2", x: 4, y: 2 },
        { id: "pod-3", x: 4, y: 3 },
      ],
      goals: [{ x: 4, y: 3, label: "CAMP" }],
    },
    validate: (trace) => {
      const last = getFinalStep(trace);
      const noErr = !hasError(trace);
      const collectedAll = (last?.worldState?.collected?.length ?? 0) === 3;
      const posOk = last?.worldState?.botX === 4 && last?.worldState?.botY === 3;
      const checks = [
        { label: "No Python errors", passed: noErr },
        { label: "Collected all 3 seed-pods", passed: collectedAll },
        { label: "Reached final camp (4, 3)", passed: posOk },
      ];
      return {
        passed: checks.every((c) => c.passed),
        message: checks.every((c) => c.passed)
          ? "Trail complete! You've mastered variables, gates, loops, and the call stack."
          : "Call `turn_right()` and `march(2)` after `march(3)` to finish the trail.",
        checks,
      };
    },
  },
];

export function getLevelById(id: string): LevelDef {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getWorldById(id: string): WorldDef {
  return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
}
