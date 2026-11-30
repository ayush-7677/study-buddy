
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request) {
    try {
        const { question, level } = await request.json();

        if (!question || typeof question !== "string") {
            return Response.json(
                { error: "Question is required" },
                { status: 400 }
            );
        }

        const prompt = `
        You are an expert DSA mentor.

        A student is solving this problem:
        ${question}

        Student's current level: ${level || "Beginner"}

        Your task:
        1. Do not provide the complete solution.
        2. Give only a small hint.
        3. Help the student understand the approach.
        4. Ask guiding questions.
        5. Never reveal the complete code.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return Response.json({
            hint: response.text,
        });

    } catch (error) {
        console.error("AI Error:", error);

        return Response.json(
            { error: "Failed to generate hint" },
            { status: 500 }
        );
    }
}
