import type { Lang } from "@/lib/i18n";
import type { Question, TestMode } from "@/lib/questions";
import type { AnswerRecord } from "@/lib/types";

import type { AnswerInputMode } from "./setup-preferences";

/** Local storage key of a test that was started but not finished. */
export const TEST_DRAFT_KEY = "saythi:v1:test-draft";

/** How old an unfinished test can be and still resume. */
export const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** An unfinished test saved in this browser. */
export interface TestDraft {
  savedAt: number;
  mode: TestMode;
  testId: string;
  testTitle: string;
  questions: Question[];
  answers: AnswerRecord[];
  currentIndex: number;
  typedText: string;
  notes: string;
  inputMode: AnswerInputMode;
  handsFree: boolean;
  teacherReview: boolean;
  lang: Lang;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuestion(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.prompt === "string" &&
    (value.part === 1 || value.part === 2 || value.part === 3)
  );
}

function isAnswer(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.questionId === "string" &&
    typeof value.transcript === "string" &&
    value.transcript.trim().length > 0
  );
}

/**
 * Reads one saved unfinished test. Returns null when it is missing, broken,
 * too old, or does not match its questions.
 */
export function parseTestDraft(
  raw: string | null,
  now: number = Date.now(),
): TestDraft | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  const savedAt =
    typeof value.savedAt === "number" && Number.isFinite(value.savedAt)
      ? value.savedAt
      : NaN;
  if (!Number.isFinite(savedAt)) return null;
  if (now - savedAt < -60_000 || now - savedAt > DRAFT_MAX_AGE_MS) return null;
  if (value.mode !== "full" && value.mode !== "quick") return null;
  if (typeof value.testId !== "string" || value.testId.length === 0) return null;
  if (typeof value.testTitle !== "string") return null;
  if (value.lang !== "en" && value.lang !== "vi") return null;
  if (value.inputMode !== "voice" && value.inputMode !== "typed") return null;
  if (
    typeof value.handsFree !== "boolean" ||
    typeof value.teacherReview !== "boolean"
  ) {
    return null;
  }
  if (typeof value.typedText !== "string" || typeof value.notes !== "string") {
    return null;
  }
  if (
    !Array.isArray(value.questions) ||
    value.questions.length === 0 ||
    !value.questions.every(isQuestion)
  ) {
    return null;
  }
  if (!Array.isArray(value.answers) || !value.answers.every(isAnswer)) {
    return null;
  }
  const questions = value.questions as Question[];
  const answers = value.answers as AnswerRecord[];
  const currentIndex = value.currentIndex;
  if (typeof currentIndex !== "number" || !Number.isInteger(currentIndex)) {
    return null;
  }
  if (currentIndex < 0 || currentIndex >= questions.length) return null;
  // Answers are saved in question order, so the draft must match its test.
  if (answers.length !== currentIndex) return null;
  if (answers.some((answer, index) => answer.questionId !== questions[index].id)) {
    return null;
  }
  return {
    savedAt,
    mode: value.mode,
    testId: value.testId,
    testTitle: value.testTitle,
    questions,
    answers,
    currentIndex,
    typedText: value.typedText,
    notes: value.notes,
    inputMode: value.inputMode,
    handsFree: value.handsFree,
    teacherReview: value.teacherReview,
    lang: value.lang,
  };
}

/** Reads the unfinished test from this browser. Clears it when it is bad. */
export function readTestDraft(now: number = Date.now()): TestDraft | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(TEST_DRAFT_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  const parsed = parseTestDraft(raw, now);
  if (!parsed) {
    try {
      window.localStorage.removeItem(TEST_DRAFT_KEY);
    } catch {
      // Storage can be blocked; nothing else to clean.
    }
  }
  return parsed;
}

/** Saves the unfinished test in this browser. */
export function saveTestDraft(draft: TestDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TEST_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be blocked; the test still works for this visit.
  }
}

/** Removes the unfinished test after it ends or is submitted. */
export function clearTestDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TEST_DRAFT_KEY);
  } catch {
    // Storage can be blocked.
  }
}
