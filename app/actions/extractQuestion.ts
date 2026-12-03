// app/actions/extractQuestion.ts
"use server";

export type QuestionOption = {
  label: string;
  text: string;
};

export type QuestionDetails = {
  sourceType: "url" | "text";
  sourceUrl: string | null;
  title: string;
  questionText: string;
  options: QuestionOption[];
  totalLines: number;
};

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function parseQuestionDetails(
  rawText: string,
  sourceType: "url" | "text",
  sourceUrl?: string,
): QuestionDetails {
  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const optionRegex = /^([A-Da-d])[\)\.]\s+(.+)$/;
  const options: QuestionOption[] = [];
  const promptLines: string[] = [];

  for (const line of lines) {
    const match = line.match(optionRegex);
    if (match) {
      options.push({ label: match[1].toUpperCase(), text: match[2].trim() });
    } else if (options.length === 0) {
      promptLines.push(line);
    }
  }

  const questionText =
    promptLines.slice(0, 6).join(" ").slice(0, 800) ||
    lines.slice(0, 4).join(" ").slice(0, 800) ||
    "Could not extract a clear question prompt.";

  const title =
    lines[0]?.slice(0, 100) ||
    (sourceType === "url" ? "Question from URL" : "Pasted Question");

  return {
    sourceType,
    sourceUrl: sourceUrl ?? null,
    title,
    questionText,
    options,
    totalLines: lines.length,
  };
}

export async function fetchQuestionFromInput(
  input: string,
): Promise<{ details?: QuestionDetails; error?: string }> {
  const trimmed = input.trim();
  if (!trimmed) {
    return { error: "Please enter a URL or paste question text." };
  }

  let isUrl = false;
  try {
    const parsed = new URL(trimmed);
    isUrl = parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    isUrl = false;
  }

  try {
    if (isUrl) {
      const response = await fetch(trimmed, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; StudyBuddyBot/1.0)",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        return {
          error: `Website returned status ${response.status}. Try pasting the question text instead.`,
        };
      }

      const html = await response.text();
      const extractedText = stripHtmlToText(html);

      if (!extractedText) {
        return {
          error:
            "No readable text found on that page. Try pasting the question text instead.",
        };
      }

      return { details: parseQuestionDetails(extractedText, "url", trimmed) };
    }

    return { details: parseQuestionDetails(trimmed, "text") };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch question.";
    return { error: message };
  }
}
