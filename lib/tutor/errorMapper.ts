import { FriendlyError, TraceError } from "@/lib/types";

export function mapFriendlyError(error: TraceError, code: string): FriendlyError {
  const { type, message, lineNo } = error;
  const lineText = lineNo ? (code.split("\n")[lineNo - 1] ?? "").trim() : "";

  if (type === "NameError") {
    const match = message.match(/name '([^']+)' is not defined/);
    const missing = match?.[1] ?? "that name";
    return {
      title: `Unknown name: \`${missing}\``,
      explanation: `Python looked for a variable or function called \`${missing}\` and couldn't find it in memory.`,
      suggestion: `Check the spelling of \`${missing}\`, or make sure you assign it before using it (e.g., \`${missing} = ...\`).`,
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "IndentationError") {
    return {
      title: "Spacing / indentation mismatch",
      explanation:
        "Python uses spaces at the start of a line to know which lines belong inside an `if`, `for`, `while`, or `def` block.",
      suggestion:
        "Use 4 spaces for each level inside a block, and make sure lines at the same level line up cleanly.",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "SyntaxError") {
    const missingColon =
      /^(if|elif|else|for|while|def)\b/.test(lineText) && !lineText.endsWith(":");
    return {
      title: missingColon ? "Missing colon `:` at end of line" : "Python couldn't read this line",
      explanation: missingColon
        ? `Lines starting with \`if\`, \`for\`, \`while\`, or \`def\` must end with a colon \`:\`.`
        : "There's a small punctuation or grammar slip on this line (like an unclosed quote, missing parenthesis, or `=` instead of `==`).",
      suggestion: missingColon
        ? `Add a \`:\` at the end of line ${lineNo ?? ""}.`
        : "Check matching quotes (`\"...\"`), parentheses (`(...)`), and colons (`:`).",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "TypeError") {
    return {
      title: "Mismatched value types",
      explanation:
        "You tried to combine or pass two types that don't work together — for example, adding a number (`int`) and text (`str`), or passing the wrong number of arguments to a function.",
      suggestion:
        "Look at the specimen badges (`int`, `str`, `bool`) in the Memory pane to check what type each variable holds.",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "IndexError") {
    return {
      title: "List index out of range",
      explanation:
        "You asked for a position in a list that doesn't exist. Remember Python counts from `0`, so a 3-item list has indexes `0`, `1`, and `2`.",
      suggestion: "Double-check your loop bounds or subtract 1 from the last index.",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "ZeroDivisionError") {
    return {
      title: "Division by zero",
      explanation: "Python can't divide a number by `0`.",
      suggestion: "Check the variable in the denominator — step back one line to see why it became `0`.",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  if (type === "ValueError") {
    return {
      title: "Unexpected value",
      explanation: `A function received the right type, but an invalid value: ${message}.`,
      suggestion: "Check the value you passed into the function on this line.",
      lineNo,
      rawType: type,
      rawMessage: message,
    };
  }

  return {
    title: `${type} on line ${lineNo ?? "?"}`,
    explanation: message || "Python ran into an unexpected error while running this line.",
    suggestion: "Step back one frame in the timeline to inspect the values right before this happened.",
    lineNo,
    rawType: type,
    rawMessage: message,
  };
}
