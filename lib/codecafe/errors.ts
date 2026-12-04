import { CafeError, FriendlyCafeError } from "@/lib/codecafe/types";

export function mapCafeError(error: CafeError): FriendlyCafeError {
  const { type, message, line } = error;
  const raw = `${type}: ${message}`;

  if (type === "NameError") {
    const missing = message.match(/name '([^']+)' is not defined/)?.[1] ?? "that word";
    return {
      headline: `Python doesn't recognize \`${missing}\` yet.`,
      tip: `If \`${missing}\` is a drink name, wrap it in quotes like "${missing}". If it's a sticky note, create it first!`,
      raw,
      line,
    };
  }

  if (type === "IndentationError") {
    return {
      headline: "Those spaces at the start of the line look a little uneven.",
      tip: "Lines inside a `for` loop or `def` recipe card need 4 spaces at the front.",
      raw,
      line,
    };
  }

  if (type === "SyntaxError") {
    return {
      headline: "Python tripped on a tiny punctuation mark here.",
      tip: 'Check for matching quotes ("latte"), parentheses (), or a colon : at the end of `for` and `def` lines.',
      raw,
      line,
    };
  }

  if (type === "TypeError") {
    return {
      headline: "Those two values don't mix together.",
      tip: "Check whether you're multiplying a number or passing the right value into a command.",
      raw,
      line,
    };
  }

  return {
    headline: "Python paused on this line.",
    tip: "Fix it and re-run — you're one character away.",
    raw,
    line,
  };
}
