"use client";

import { useSyncExternalStore } from "react";

import type { CriterionKey, Report } from "./types";

/** Overall band and criterion bands from one finished test. */
export interface ProgressEntry {
  id: string;
  createdAt: string;
  overall: number;
  criteria: Partial<Record<CriterionKey, number | null>>;
  mode: Report["mode"];
  testTitle?: string;
}

const STORAGE_KEY = "saythi:v1:progress";
const CHANGE_EVENT = "saythi:progress-changed";
const MAX_ENTRIES = 30;
const CRITERION_KEYS: CriterionKey[] = [
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
];

const EMPTY: ProgressEntry[] = [];

let cachedRaw: string | null = null;
let cachedList: ProgressEntry[] | null = null;
let cacheReady = false;

function isProgressEntry(value: unknown): value is ProgressEntry {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<ProgressEntry>;
  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.createdAt === "string" &&
    typeof item.overall === "number" &&
    typeof item.criteria === "object" &&
    item.criteria !== null
  );
}

function readHistory(): ProgressEntry[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (cacheReady && raw === cachedRaw) return cachedList ?? EMPTY;
  cachedRaw = raw;
  cacheReady = true;
  if (!raw) {
    cachedList = EMPTY;
    return EMPTY;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    cachedList = Array.isArray(parsed)
      ? parsed.filter(isProgressEntry).slice(0, MAX_ENTRIES)
      : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
}

function writeHistory(list: ProgressEntry[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    cacheReady = false;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onLocalChange = () => {
    cacheReady = false;
    onStoreChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onLocalChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onLocalChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onLocalChange);
  };
}

/** Returns the test history, newest first. Stays empty on the server. */
export function useProgressHistory(): ProgressEntry[] {
  return useSyncExternalStore(subscribe, readHistory, () => EMPTY);
}

/** Finds the test before the given report, or null when there is none. */
export function findPreviousProgress(
  history: ProgressEntry[],
  reportId: string,
): ProgressEntry | null {
  return history.find((entry) => entry.id !== reportId) ?? null;
}

/** Stores one report's bands in this browser. A report already stored is updated. */
export function recordProgress(report: Report): boolean {
  const criteria: Partial<Record<CriterionKey, number | null>> = {};
  for (const key of CRITERION_KEYS) {
    const found = report.criteria.find((item) => item.key === key);
    criteria[key] = found ? found.band : null;
  }
  const entry: ProgressEntry = {
    id: report.id,
    createdAt: report.createdAt,
    overall: report.overall,
    criteria,
    mode: report.mode,
    testTitle: report.testTitle,
  };
  const current = readHistory();
  const existingIndex = current.findIndex((item) => item.id === entry.id);
  const list =
    existingIndex >= 0
      ? current.map((item, index) => (index === existingIndex ? entry : item))
      : [entry, ...current];
  return writeHistory(list.slice(0, MAX_ENTRIES));
}
