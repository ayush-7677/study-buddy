"use client";

import { useSyncExternalStore } from "react";

export type PreferredLanguage = "C++" | "Python" | "Java" | "JavaScript";

export interface UserProfile {
  name: string;
  language: PreferredLanguage;
  goal: string;
}

export interface PracticeProblem {
  id: string;
  title: string;
  description: string;
  sourceType: string;
  solved: boolean;
  hintsUsed: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudyData {
  profile: UserProfile;
  problems: PracticeProblem[];
  activeProblemId: string | null;
}

const STORAGE_KEY = "dsa_study_buddy_v1";
const STORE_EVENT = "dsa_study_buddy_change";

const DEFAULT_DATA: StudyData = {
  profile: {
    name: "Learner",
    language: "C++",
    goal: "Master DSA & coding interviews",
  },
  problems: [],
  activeProblemId: null,
};

let cachedRaw: string | null = null;
let cachedData: StudyData = DEFAULT_DATA;

function makeProblemId(title: string, description: string): string {
  const base = `${title.trim().toLowerCase()}::${description.trim().slice(0, 80).toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < base.length; i += 1) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  return `prob_${hash.toString(16)}`;
}

export function loadStudyData(): StudyData {
  if (typeof window === "undefined") return DEFAULT_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedData = DEFAULT_DATA;
      return DEFAULT_DATA;
    }
    if (raw === cachedRaw) {
      return cachedData;
    }
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedData = {
      profile: {
        ...DEFAULT_DATA.profile,
        ...(parsed.profile || {}),
      },
      problems: Array.isArray(parsed.problems) ? parsed.problems : [],
      activeProblemId:
        typeof parsed.activeProblemId === "string"
          ? parsed.activeProblemId
          : null,
    };
    return cachedData;
  } catch {
    return DEFAULT_DATA;
  }
}

function saveStudyData(data: StudyData): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(data);
  cachedRaw = raw;
  cachedData = data;
  window.localStorage.setItem(STORAGE_KEY, raw);
  window.dispatchEvent(new Event(STORE_EVENT));
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function getServerSnapshot(): StudyData {
  return DEFAULT_DATA;
}

export function useStudyData(): StudyData {
  return useSyncExternalStore(subscribe, loadStudyData, getServerSnapshot);
}

export function saveProfile(profile: UserProfile): StudyData {
  const data = loadStudyData();
  const next: StudyData = { ...data, profile };
  saveStudyData(next);
  return next;
}

export function recordProblem(
  title: string,
  description: string,
  sourceType: string,
): { data: StudyData; problemId: string } {
  const data = loadStudyData();
  const id = makeProblemId(title, description);
  const now = new Date().toISOString();
  const existing = data.problems.find((p) => p.id === id);

  let problems: PracticeProblem[];
  if (existing) {
    problems = [
      { ...existing, title, description, sourceType, updatedAt: now },
      ...data.problems.filter((p) => p.id !== id),
    ];
  } else {
    problems = [
      {
        id,
        title,
        description,
        sourceType,
        solved: false,
        hintsUsed: 0,
        createdAt: now,
        updatedAt: now,
      },
      ...data.problems,
    ].slice(0, 50);
  }

  const next: StudyData = {
    ...data,
    problems,
    activeProblemId: id,
  };
  saveStudyData(next);
  return { data: next, problemId: id };
}

export function incrementHintUsed(problemId: string): StudyData {
  const data = loadStudyData();
  const now = new Date().toISOString();
  const problems = data.problems.map((p) =>
    p.id === problemId
      ? { ...p, hintsUsed: p.hintsUsed + 1, updatedAt: now }
      : p,
  );
  const next: StudyData = { ...data, problems };
  saveStudyData(next);
  return next;
}

export function toggleProblemSolved(problemId: string): StudyData {
  const data = loadStudyData();
  const now = new Date().toISOString();
  const problems = data.problems.map((p) =>
    p.id === problemId ? { ...p, solved: !p.solved, updatedAt: now } : p,
  );
  const next: StudyData = { ...data, problems };
  saveStudyData(next);
  return next;
}

export function setActiveProblem(problemId: string | null): StudyData {
  const data = loadStudyData();
  const next: StudyData = { ...data, activeProblemId: problemId };
  saveStudyData(next);
  return next;
}

export function clearStudyData(): StudyData {
  if (typeof window !== "undefined") {
    cachedRaw = null;
    cachedData = DEFAULT_DATA;
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(STORE_EVENT));
  }
  return DEFAULT_DATA;
}
