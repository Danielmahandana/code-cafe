import { TraceStep } from "@/lib/types";

export function narrateStep(
  step: TraceStep | undefined,
  prevStep: TraceStep | undefined,
  codeLines: string[]
): string {
  if (!step) {
    return "Press Run & Trace to watch Python execute your code one line at a time.";
  }

  const rawLine = (codeLines[step.lineNo - 1] ?? "").trim();

  if (step.event === "exception" && step.error) {
    return `Line ${step.lineNo}: Python paused with a ${step.error.type} — ${step.error.message}.`;
  }

  const topFrame = step.stack[step.stack.length - 1];
  const prevTopFrame = prevStep?.stack[prevStep.stack.length - 1];

  if (step.event === "call") {
    if (topFrame?.funcName === "<module>") {
      return "Starting the program in the Global frame.";
    }
    const argSummary = Object.entries(topFrame?.locals ?? {})
      .map(([k, v]) => `${k} = ${v.value}`)
      .join(", ");
    return argSummary
      ? `Entering ${topFrame?.funcName}() with ${argSummary}. A new local frame pushes onto the stack.`
      : `Entering ${topFrame?.funcName}(). A new local frame pushes onto the stack.`;
  }

  if (step.event === "return") {
    if (topFrame?.funcName === "<module>") {
      return "Reached the end of the script. Execution complete.";
    }
    const retVal = step.returnValue ?? "None";
    return `Returning ${retVal} from ${topFrame?.funcName}() — this local frame pops off the stack.`;
  }

  // Detect variable mutations or creations on this step
  if (topFrame) {
    const changedVars = Object.entries(topFrame.locals).filter(([, v]) => v.changed);
    if (changedVars.length > 0) {
      const [name, info] = changedVars[0];
      if (info.previousValue !== undefined) {
        return `Line ${step.lineNo}: \`${name}\` was reassigned from ${info.previousValue} to ${info.value}.`;
      }
      return `Line ${step.lineNo}: Created \`${name}\` (${info.type}) with value ${info.value}.`;
    }
  }

  // Detect world action
  if (
    step.worldState?.lastAction &&
    step.worldState.lastAction !== prevStep?.worldState?.lastAction
  ) {
    return `Line ${step.lineNo}: ${step.worldState.lastAction}.`;
  }

  // Detect stdout addition
  if (prevStep && step.stdout.length > prevStep.stdout.length) {
    const added = step.stdout.slice(prevStep.stdout.length).trim();
    if (added) {
      return `Line ${step.lineNo}: Printed "${added}" to the console.`;
    }
  }

  // Control flow hints from source line
  if (rawLine.startsWith("if ") || rawLine.startsWith("elif ")) {
    const cond = rawLine.replace(/^(if|elif)\s+/, "").replace(/:$/, "");
    const entered = step.nextLineNo !== undefined && step.nextLineNo === step.lineNo + 1;
    return `Line ${step.lineNo}: Checking \`${cond}\` → ${entered ? "True, entering branch" : "False, skipping branch"}.`;
  }

  if (rawLine.startsWith("for ")) {
    return `Line ${step.lineNo}: Stepping to the next iteration of \`${rawLine.replace(/:$/, "")}\`.`;
  }

  if (rawLine.startsWith("while ")) {
    const cond = rawLine.replace(/^while\s+/, "").replace(/:$/, "");
    return `Line ${step.lineNo}: Checking loop condition \`${cond}\`.`;
  }

  if (rawLine.startsWith("def ")) {
    const fnName = rawLine.match(/^def\s+(\w+)/)?.[1] ?? "function";
    return `Line ${step.lineNo}: Defining function \`${fnName}()\` in memory (not calling it yet).`;
  }

  if (prevTopFrame && topFrame && prevTopFrame.funcName !== topFrame.funcName) {
    return `Line ${step.lineNo}: Back in ${topFrame.funcName === "<module>" ? "Global" : topFrame.funcName}().`;
  }

  return rawLine
    ? `Line ${step.lineNo}: Running \`${rawLine}\`.`
    : `Line ${step.lineNo}: Stepping forward.`;
}
