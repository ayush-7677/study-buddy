"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  setActiveProblem,
  toggleProblemSolved,
  useStudyData,
} from "@/lib/studyStore";

export default function DashboardPage() {
  const router = useRouter();
  const data = useStudyData();

  const totalProblems = data.problems.length;
  const solvedCount = data.problems.filter((p) => p.solved).length;
  const totalHints = data.problems.reduce((sum, p) => sum + p.hintsUsed, 0);

  const handleOpenProblem = (id: string, target: "/problems" | "/assistant") => {
    setActiveProblem(id);
    router.push(target);
  };

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {data.profile.name}
          </h1>
          <p className="text-sm text-neutral-400">{data.profile.goal}</p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/problems"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            + New Problem
          </Link>
          <Link
            href="/assistant"
            className="px-3.5 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-100 text-sm font-semibold"
          >
            AI Assistant
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
          <p className="text-xs text-neutral-400">Problems Practiced</p>
          <p className="mt-1 text-2xl font-bold text-white">{totalProblems}</p>
        </div>
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
          <p className="text-xs text-neutral-400">Solved</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {solvedCount}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
          <p className="text-xs text-neutral-400">Hints Used</p>
          <p className="mt-1 text-2xl font-bold text-amber-400">{totalHints}</p>
        </div>
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60">
          <p className="text-xs text-neutral-400">Language</p>
          <p className="mt-1 text-2xl font-bold text-blue-400">
            {data.profile.language}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Recent Problems</h2>

        {data.problems.length === 0 ? (
          <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-900/40 text-center space-y-2">
            <p className="text-sm text-neutral-400">
              No problems practiced yet.
            </p>
            <Link
              href="/problems"
              className="inline-block text-sm text-blue-400 hover:underline"
            >
              Fetch your first DSA problem &rarr;
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.problems.map((prob) => (
              <div
                key={prob.id}
                className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {prob.title}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      {prob.sourceType}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Hints used: {prob.hintsUsed} &middot; Updated{" "}
                    {new Date(prob.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => toggleProblemSolved(prob.id)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      prob.solved
                        ? "bg-emerald-600/20 text-emerald-300 border border-emerald-600/50"
                        : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                    }`}
                  >
                    {prob.solved ? "✓ Solved" : "Mark Solved"}
                  </button>
                  <button
                    onClick={() => handleOpenProblem(prob.id, "/problems")}
                    className="px-2.5 py-1 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => handleOpenProblem(prob.id, "/assistant")}
                    className="px-2.5 py-1 rounded text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                  >
                    Ask AI
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
