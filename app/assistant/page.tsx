"use client";

import React, { useState } from "react";
import Link from "next/link";
import { setActiveProblem, useStudyData } from "@/lib/studyStore";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  modelUsed?: string;
}

const STARTER_PROMPTS = [
  "Explain the intuition and optimal approach.",
  "What are the edge cases I should watch out for?",
  "Analyze the time and space complexity.",
];

export default function AssistantPage() {
  const studyData = useStudyData();
  const language = studyData.profile.language;
  const activeProblem = studyData.activeProblemId
    ? studyData.problems.find((p) => p.id === studyData.activeProblemId) ?? null
    : null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleClearProblemContext = () => {
    setActiveProblem(null);
  };

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content },
    ];
    setMessages(nextMessages);
    if (!textOverride) setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          problem: activeProblem
            ? {
                title: activeProblem.title,
                description: activeProblem.description,
              }
            : null,
          language,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error (${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to get assistant response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.result,
          modelUsed: data.modelUsed,
        },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send message.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">AI DSA Assistant</h1>
          <p className="text-sm text-neutral-400">
            Ask doubts, dry-run examples, or debug your approach ({language}).
          </p>
        </div>

        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="px-3 py-1.5 rounded-md text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
          >
            Clear Chat
          </button>
        )}
      </div>

      {activeProblem ? (
        <div className="p-3.5 rounded-lg border border-indigo-500/40 bg-indigo-950/30 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-indigo-300">
              Active Problem Context
            </span>
            <p className="text-sm font-medium text-white">
              {activeProblem.title}
            </p>
          </div>
          <button
            onClick={handleClearProblemContext}
            className="text-xs text-neutral-400 hover:text-white cursor-pointer"
          >
            Detach
          </button>
        </div>
      ) : (
        <div className="p-3.5 rounded-lg border border-neutral-800 bg-neutral-900/50 flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-neutral-400">
            No problem attached. You can ask general DSA questions or{" "}
            <Link href="/problems" className="text-blue-400 hover:underline">
              fetch a problem first
            </Link>
            .
          </p>
        </div>
      )}

      <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 min-h-[340px] flex flex-col justify-between space-y-4">
        {messages.length === 0 ? (
          <div className="my-auto py-8 text-center space-y-4">
            <p className="text-sm text-neutral-400">
              Start a conversation or pick a quick prompt below:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-full text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-lg text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600/20 border border-blue-500/30 text-neutral-100 ml-8"
                    : "bg-neutral-950 border border-neutral-800 text-neutral-200 mr-8"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-neutral-400">
                    {msg.role === "user" ? "You" : "DSA Study Buddy"}
                  </span>
                  {msg.modelUsed && (
                    <span className="text-[11px] text-neutral-500">
                      {msg.modelUsed}
                    </span>
                  )}
                </div>
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="p-3.5 rounded-lg bg-neutral-950 border border-neutral-800 text-sm text-neutral-400 mr-8">
                Thinking...
              </div>
            )}
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2 pt-2 border-t border-neutral-800"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about algorithms, complexity, or your code..."
            className="flex-1 px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
