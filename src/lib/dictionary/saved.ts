"use client";

import { useSyncExternalStore } from "react";

import type { DictionaryEntry } from "./index";

/** One word saved from the report word popup. */
export interface SavedWord {
  word: string;
  ipa: string | null;
  pos: string | null;
  senses: string[];
  english: string[];
  /** Sentence from the learner's own answer, when the word came from one. */
  sentence: string | null;
  audioUrl: string | null;
  savedAt: number;
}

const STORAGE_KEY = "saythi:v1:saved-words";
const CHANGE_EVENT = "saythi:saved-words-changed";
const MAX_WORDS = 500;

const EMPTY: SavedWord[] = [];

let cachedRaw: string | null = null;
let cachedList: SavedWord[] | null = null;
let cacheReady = false;

function isSavedWord(value: unknown): value is SavedWord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<SavedWord>;
  return (
    typeof item.word === "string" &&
    item.word.length > 0 &&
    Array.isArray(item.senses) &&
    Array.isArray(item.english) &&
    typeof item.savedAt === "number"
  );
}

function readSaved(): SavedWord[] {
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
      ? parsed.filter(isSavedWord).slice(0, MAX_WORDS)
      : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
}

function writeSaved(list: SavedWord[]): boolean {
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

/** Returns the saved words, newest first. Stays empty on the server. */
export function useSavedWords(): SavedWord[] {
  return useSyncExternalStore(subscribe, readSaved, () => EMPTY);
}

/** Saves a looked-up word. A word already saved is updated in place. */
export function saveWordEntry(
  entry: DictionaryEntry,
  sentence?: string,
): boolean {
  const word = entry.word.trim().toLowerCase();
  if (!word) return false;
  const current = readSaved();
  const existing = current.find((item) => item.word === word);
  const next: SavedWord = {
    word,
    ipa: entry.ipa,
    pos: entry.pos,
    senses: entry.senses.slice(0, 2),
    english: entry.english.slice(0, 2),
    sentence: sentence?.trim() || existing?.sentence || null,
    audioUrl: entry.audioUrl ?? existing?.audioUrl ?? null,
    savedAt: existing?.savedAt ?? Date.now(),
  };
  const list = existing
    ? current.map((item) => (item.word === word ? next : item))
    : [next, ...current];
  return writeSaved(list.slice(0, MAX_WORDS));
}

/** Removes one saved word. Returns false when it was not saved. */
export function removeSavedWord(raw: string): boolean {
  const word = raw.trim().toLowerCase();
  if (!word) return false;
  const list = readSaved();
  if (!list.some((item) => item.word === word)) return false;
  return writeSaved(list.filter((item) => item.word !== word));
}
