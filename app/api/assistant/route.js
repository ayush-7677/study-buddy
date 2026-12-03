import { NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { messages, problem, language = "C++" } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one message." },
        { status: 400 },
      );
    }

    const problemContext = problem?.title
      ? `\nActive Problem Context:\nTitle: ${problem.title}\nStatement: ${problem.description || ""}\n`
      : "";

    const tutorPreamble = [
      `You are DSA Study Buddy, a clear and encouraging Data Structures & Algorithms tutor.`,
      `The user's preferred programming language is ${language}.`,
      `Guide the learner step-by-step, explain time/space complexity clearly, and provide ${language} code examples when helpful.`,
      problemContext,
    ]
      .filter(Boolean)
      .join("\n");

    const contents = messages.map((msg, idx) => {
      const role = msg.role === "assistant" ? "model" : "user";
      const text =
        idx === 0 && role === "user"
          ? `${tutorPreamble}\n\nLearner's question:\n${msg.content}`
          : msg.content;
      return {
        role,
        parts: [{ text }],
      };
    });

    const { modelUsed, result } = await generateWithGemini({ contents });

    return NextResponse.json({
      success: true,
      modelUsed,
      result,
    });
  } catch (error) {
    console.error("Assistant API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate assistant response." },
      { status: 500 },
    );
  }
}
