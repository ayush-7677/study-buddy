"use client";

import React, { useState } from "react";
import {
  clearStudyData,
  PreferredLanguage,
  saveProfile,
  useStudyData,
} from "@/lib/studyStore";

const LANGUAGES: PreferredLanguage[] = ["C++", "Python", "Java", "JavaScript"];

export default function ProfilePage() {
  const studyData = useStudyData();
  const [draft, setDraft] = useState<{
    name?: string;
    language?: PreferredLanguage;
    goal?: string;
  }>({});
  const [savedMsg, setSavedMsg] = useState("");

  const name = draft.name ?? studyData.profile.name;
  const language = draft.language ?? studyData.profile.language;
  const goal = draft.goal ?? studyData.profile.goal;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfile({
      name: name.trim() || "Learner",
      language,
      goal: goal.trim() || "Master DSA & coding interviews",
    });
    setDraft({});
    setSavedMsg("Preferences saved.");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  const handleReset = () => {
    clearStudyData();
    setDraft({});
    setSavedMsg("Study progress cleared.");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  return (
    <main className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile &amp; Settings</h1>
        <p className="text-sm text-neutral-400">
          Your preferences are used across the Problem Solver and AI Assistant.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/60 space-y-4"
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-neutral-200">
            Display Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, name: e.target.value }))
            }
            className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-neutral-200">
            Preferred Coding Language
          </label>
          <select
            value={language}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                language: e.target.value as PreferredLanguage,
              }))
            }
            className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-neutral-200">
            Study Goal
          </label>
          <input
            type="text"
            value={goal}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, goal: e.target.value }))
            }
            className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 flex-wrap">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
          >
            Save Preferences
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg border border-red-800/70 text-red-400 hover:bg-red-950/40 text-sm font-medium cursor-pointer"
          >
            Reset Study Progress
          </button>
        </div>

        {savedMsg && <p className="text-sm text-emerald-400">{savedMsg}</p>}
      </form>
    </main>
  );
}
