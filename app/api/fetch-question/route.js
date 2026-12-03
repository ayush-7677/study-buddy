import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

const isValidUrl = (string) => {
  try {
    const parsed = new URL(string);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export async function POST(request) {
  try {
    const { input } = await request.json();

    if (!input || !input.trim()) {
      return NextResponse.json(
        { error: "Please provide a URL or pasted text." },
        { status: 400 },
      );
    }

    let title = "";
    let description = "";
    let sourceType = "";

    if (isValidUrl(input.trim())) {
      sourceType = "URL";
      const response = await fetch(input.trim(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(
          `Could not access the provided URL (HTTP ${response.status}). Try pasting the question text instead.`,
        );
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      title = $("h1").first().text().trim() || $("title").text().trim();
      const paragraphs = $("p")
        .slice(0, 6)
        .map((_, el) => $(el).text().trim())
        .get()
        .filter(Boolean);
      description = paragraphs.join("\n\n");

      if (!description) {
        throw new Error(
          "No readable problem description found at that URL (it may be JS-rendered or blocked). Try pasting the question text instead.",
        );
      }
    } else {
      sourceType = "Pasted Text";
      const lines = input
        .trim()
        .split("\n")
        .filter((line) => line.trim() !== "");

      title = lines[0] || "Untitled Problem";
      description =
        lines.slice(1).join("\n") || "No additional details provided.";
    }

    return NextResponse.json({
      success: true,
      sourceType,
      question: {
        title,
        description,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to retrieve question details." },
      { status: 500 },
    );
  }
}
