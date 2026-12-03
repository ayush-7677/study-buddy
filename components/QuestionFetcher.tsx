"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  incrementHintUsed,
  recordProblem,
  setActiveProblem,
  toggleProblemSolved,
  useStudyData,
} from "@/lib/studyStore";

type Stage = "hint1" | "hint2" | "solution";

export default function QuestionFetcher() {
  const router = useRouter();
  const studyData = useStudyData();
  const language = studyData.profile.language;
  const activeProblem = studyData.activeProblemId
    ? studyData.problems.find((p) => p.id === studyData.activeProblemId) ?? null
    : null;

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [hintsByProblem, setHintsByProblem] = useState<
    Record<string, { hint1?: string; hint2?: string; solution?: string }>
  >({});
  const [loadingStage, setLoadingStage] = useState<Stage | null>(null);
  const [hintError, setHintError] = useState("");

  const currentHints = activeProblem ? hintsByProblem[activeProblem.id] || {} : {};

  const handleFetchQuestion = async () => {
    if (!input.trim()) {
      setError("Please enter a problem URL or paste the question text.");
      return;
    }

    setLoading(true);
    setError("");
    setHintError("");

    try {
      const response = await fetch("/api/fetch-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          `Server error (${response.status}): Check your terminal logs.`,
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      recordProblem(
        data.question.title,
        data.question.description,
        data.sourceType,
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch question.");
    } finally {
      setLoading(false);
    }
  };

  const handleGetHelp = async (stage: Stage) => {
    if (!activeProblem) return;
    if (currentHints[stage]) return;

    setLoadingStage(stage);
    setHintError("");

    try {
      const response = await fetch("/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activeProblem.title,
          description: activeProblem.description,
          stage,
          language,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          `Server error (${response.status}): Check your terminal logs.`,
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      const problemId = activeProblem.id;
      setHintsByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ...(prev[problemId] || {}),
          [stage]: data.result,
        },
      }));

      incrementHintUsed(problemId);
    } catch (err: unknown) {
      setHintError(
        err instanceof Error ? err.message : "Failed to generate hint.",
      );
    } finally {
      setLoadingStage(null);
    }
  };

  const handleToggleSolved = () => {
    if (!activeProblem) return;
    toggleProblemSolved(activeProblem.id);
  };

  const handleAskAssistant = () => {
    if (activeProblem) {
      setActiveProblem(activeProblem.id);
    }
    router.push("/assistant");
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/60 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="text-xl font-bold text-white">Fetch DSA Question</h1>
          <span className="text-xs px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300">
            Solution language: {language}
          </span>
        </div>
        <p className="text-sm text-neutral-400">
          Paste a problem link or raw problem statement below:
        </p>

        <textarea
          rows={5}
          className="w-full p-3 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-sm focus:outline-none focus:border-blue-500"
          placeholder="Paste URL (e.g., https://...) or paste question text here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button
          onClick={handleFetchQuestion}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {loading ? "Fetching..." : "Fetch Question"}
        </button>

        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>

      {activeProblem && (
        <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/60 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-200">
              {activeProblem.sourceType}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleSolved}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeProblem.solved
                    ? "bg-emerald-600/20 text-emerald-300 border border-emerald-600/50"
                    : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                }`}
              >
                {activeProblem.solved ? "✓ Solved" : "Mark as Solved"}
              </button>
              <button
                onClick={handleAskAssistant}
                className="px-3 py-1.5 rounded-md text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
              >
                Ask AI Assistant &rarr;
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              {activeProblem.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">
              {activeProblem.description}
            </p>
          </div>

          <div className="pt-4 border-t border-neutral-800 flex gap-2.5 flex-wrap">
            <button
              onClick={() => handleGetHelp("hint1")}
              disabled={loadingStage !== null}
              className="px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loadingStage === "hint1" ? "Generating..." : "💡 Hint 1"}
            </button>

            <button
              onClick={() => handleGetHelp("hint2")}
              disabled={loadingStage !== null || !currentHints.hint1}
              title={!currentHints.hint1 ? "Unlock Hint 1 first" : ""}
              className={`px-3.5 py-2 rounded-lg text-white text-sm font-semibold transition-colors ${
                !currentHints.hint1
                  ? "bg-neutral-700 cursor-not-allowed opacity-70"
                  : "bg-amber-600 hover:bg-amber-500 cursor-pointer"
              }`}
            >
              {loadingStage === "hint2" ? "Generating..." : "🧠 Hint 2"}
            </button>

            <button
              onClick={() => handleGetHelp("solution")}
              disabled={loadingStage !== null}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loadingStage === "solution"
                ? "Generating..."
                : `✅ Full Solution (${language})`}
            </button>
          </div>

          {hintError && <p className="text-sm text-red-400">{hintError}</p>}

          {currentHints.hint1 && (
            <div className="p-3.5 rounded-lg bg-teal-950/50 border-l-4 border-teal-500">
              <strong className="text-sm text-teal-300">💡 Hint 1:</strong>
              <p className="mt-1.5 text-sm text-neutral-200 whitespace-pre-wrap">
                {currentHints.hint1}
              </p>
            </div>
          )}

          {currentHints.hint2 && (
            <div className="p-3.5 rounded-lg bg-amber-950/50 border-l-4 border-amber-500">
              <strong className="text-sm text-amber-300">🧠 Hint 2:</strong>
              <p className="mt-1.5 text-sm text-neutral-200 whitespace-pre-wrap">
                {currentHints.hint2}
              </p>
            </div>
          )}

          {currentHints.solution && (
            <div className="p-4 rounded-lg bg-neutral-950 border-l-4 border-red-500">
              <strong className="text-sm text-red-300">✅ Full Solution:</strong>
              <pre className="mt-2 text-xs font-mono text-neutral-200 whitespace-pre-wrap overflow-x-auto">
                {currentHints.solution}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
