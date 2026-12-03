import { NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { title, description, stage, language = "C++" } = await request.json();

    if (!title || !description || !stage) {
      return NextResponse.json(
        { error: "Missing question details or hint stage." },
        { status: 400 },
      );
    }

    let promptInstruction = "";

    if (stage === "hint1") {
      promptInstruction = `
        Give ONLY Hint 1 (a subtle nudge) for this DSA problem.
        - Point out the key observation, edge case, or general pattern/category without naming the exact algorithm or writing any code.
        - Keep it concise (2-3 sentences max).
      `;
    } else if (stage === "hint2") {
      promptInstruction = `
        Give ONLY Hint 2 (an algorithmic approach hint) for this DSA problem.
        - Explain the specific data structure or algorithm to use and how the state transitions or steps work.
        - Do NOT write the full code solution yet. Keep it to 3-5 sentences.
      `;
    } else if (stage === "solution") {
      promptInstruction = `
        Provide the complete, optimal solution for this DSA problem:
        1. Brief explanation of the optimal intuition.
        2. Clean, well-commented ${language} implementation.
        3. Time Complexity and Space Complexity analysis.
      `;
    } else {
      return NextResponse.json(
        { error: "Invalid stage requested." },
        { status: 400 },
      );
    }

    const promptText = `
      Problem Title: ${title}
      Problem Statement: ${description}

      Task: ${promptInstruction}
    `;

    const { modelUsed, result } = await generateWithGemini({
      contents: [{ role: "user", parts: [{ text: promptText }] }],
    });

    return NextResponse.json({
      success: true,
      modelUsed,
      result,
    });
  } catch (error) {
    console.error("Hint API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate hint/solution." },
      { status: 500 },
    );
  }
}
