import { NextRequest, NextResponse } from "next/server";

interface TutorRequestBody {
  levelTitle: string;
  levelGoal: string;
  code: string;
  currentLineNo?: number;
  error?: { type: string; message: string; lineNo?: number } | null;
  question?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TutorRequestBody;
    const { levelTitle, levelGoal, code, currentLineNo, error, question } = body;

    // Optional live LLM call if GEMINI_API_KEY is configured in environment
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const prompt = [
        "You are Seedling, a calm, Socratic Python tutor inside TraceLab.",
        "Never give away the full solution code. Ask 1 guiding question and give 1 gentle, concrete observation.",
        `Level: ${levelTitle}`,
        `Goal: ${levelGoal}`,
        `Current line: ${currentLineNo ?? "unknown"}`,
        error ? `Error: ${error.type}: ${error.message} (line ${error.lineNo ?? "?"})` : "No error.",
        `Learner code:\n${code}`,
        question ? `Learner asks: ${question}` : "Learner clicked 'Explain why my code failed'.",
      ].join("\n\n");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ??
          "Let's look closely at the Memory pane on the line that just ran.";
        return NextResponse.json({
          reply: text,
          mode: "ai",
        });
      }
    }

    // Deterministic Socratic fallback (works offline / zero-config)
    const lines = code.split("\n");
    const focusLine = currentLineNo ? lines[currentLineNo - 1]?.trim() : "";

    let reply = "";
    if (error) {
      reply = `Let's pause at line ${error.lineNo ?? currentLineNo ?? "?"} where Python raised a \`${error.type}\`.\n\nLook at the line right before it in the Memory pane: what variables exist in the Global frame, and what types do their specimen badges show?\n\n**Guiding question:** What did you expect \`${focusLine || "that line"}\` to do, and which single name or symbol looks different from what Python expects?`;
    } else if (question) {
      reply = `Great question! For **${levelTitle}**, try scrubbing backward two steps on the trail and watching the Memory pane.\n\n**Guiding question:** Which variable in your Global or local frame changes on line ${currentLineNo ?? 1}, and does its final value match the mission brief?`;
    } else {
      reply = `Your code ran without crashing, so you're closer than you think!\n\nCompare the final state of the game canvas with the mission goal: *${levelGoal}*\n\n**Guiding question:** If you step through the last 3 dots on the timeline, where does the rover's path or a variable's value diverge from what you planned?`;
    }

    return NextResponse.json({
      reply,
      mode: "socratic-local",
    });
  } catch {
    return NextResponse.json(
      {
        reply: "I couldn't read the trace right now — try running your code once more and stepping to the line you want to inspect.",
        mode: "socratic-local",
      },
      { status: 200 }
    );
  }
}
