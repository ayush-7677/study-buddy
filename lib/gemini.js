// Shared Gemini API helper with automatic fallback across active model families

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemma-4-31b-it",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Generates text using the Gemini v1beta API with automatic model fallback.
 * @param {object} options
 * @param {Array<{role: string, parts: Array<{text: string}>}>} options.contents
 * @returns {Promise<{modelUsed: string, result: string}>}
 */
export async function generateWithGemini({ contents }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }

  const errorLog = [];

  for (const model of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({ contents }),
          signal: AbortSignal.timeout(12000),
        },
      );

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        errorLog.push(`${model}: non-JSON (${response.status})`);
        continue;
      }

      if (response.ok) {
        const resultText =
          data.candidates?.[0]?.content?.parts?.[0]?.text ||
          "No response generated.";

        return {
          modelUsed: model,
          result: resultText,
        };
      }

      const msg = data.error?.message || `HTTP ${response.status}`;
      console.warn(`[Gemini API] ${model} failed (${response.status}): ${msg}`);
      errorLog.push(`${model} (${response.status}): ${msg}`);

      if (response.status === 429 || response.status >= 500) {
        await sleep(400);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Request failed";
      console.warn(`[Gemini API] ${model} error: ${msg}`);
      errorLog.push(`${model}: ${msg}`);
    }
  }

  throw new Error(errorLog.join(" | "));
}
