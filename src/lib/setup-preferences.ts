import type { TestMode } from "./questions";

/** How the candidate gives each answer. */
export type AnswerInputMode = "voice" | "typed";

/** Local storage key of the setup choices saved in this browser. */
export const SETUP_PREFERENCES_KEY = "saythi:v1:setup";

/** Choices from the setup screen, saved between visits. */
export interface SetupPreferences {
  mode: TestMode;
  testId: string;
  handsFree: boolean;
  teacherReview: boolean;
  inputMode: AnswerInputMode;
}

export const DEFAULT_SETUP_PREFERENCES: SetupPreferences = {
  mode: "full",
  testId: "",
  handsFree: true,
  teacherReview: false,
  inputMode: "voice",
};

/** Reads saved setup choices from a raw JSON string. Bad values use defaults. */
export function parseSetupPreferences(raw: string | null): SetupPreferences {
  if (!raw) return DEFAULT_SETUP_PREFERENCES;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return DEFAULT_SETUP_PREFERENCES;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return DEFAULT_SETUP_PREFERENCES;
  }
  const saved = value as Record<string, unknown>;
  return {
    mode: saved.mode === "quick" ? "quick" : "full",
    testId: typeof saved.testId === "string" ? saved.testId : "",
    handsFree:
      typeof saved.handsFree === "boolean"
        ? saved.handsFree
        : DEFAULT_SETUP_PREFERENCES.handsFree,
    teacherReview:
      typeof saved.teacherReview === "boolean"
        ? saved.teacherReview
        : DEFAULT_SETUP_PREFERENCES.teacherReview,
    inputMode: saved.inputMode === "typed" ? "typed" : "voice",
  };
}

/** Reads the setup choices from this browser. Returns defaults when blocked. */
export function readSetupPreferences(): SetupPreferences {
  if (typeof window === "undefined") return DEFAULT_SETUP_PREFERENCES;
  try {
    return parseSetupPreferences(
      window.localStorage.getItem(SETUP_PREFERENCES_KEY),
    );
  } catch {
    return DEFAULT_SETUP_PREFERENCES;
  }
}

/** Saves the setup choices in this browser. */
export function saveSetupPreferences(preferences: SetupPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SETUP_PREFERENCES_KEY,
      JSON.stringify(preferences),
    );
  } catch {
    // Storage can be blocked; the in-memory choice still works.
  }
}
