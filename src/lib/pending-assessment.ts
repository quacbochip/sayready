import { isSubmissionId } from "@/lib/assessment/submission-id";
import type { Lang } from "@/lib/i18n";
import type { Question, TestMode } from "@/lib/questions";
import type { AnswerRecord } from "@/lib/types";

/** Local storage key of a test that is waiting for its score. */
export const PENDING_ASSESSMENT_KEY = "saythi:v1:pending-assessment";

/** Longest wait for one score before the page stops and offers a retry. */
export const MAX_SCORING_WAIT_MS = 5 * 60 * 1000;

/** How old a pending score can be and still resume after a reload. */
export const RESUMABLE_AGE_MS = 30 * 60 * 1000;

/** A submitted test saved in the browser until its report is ready. */
export interface PendingAssessment {
  submissionId: string;
  jobId: string | null;
  createdAt: number;
  mode: TestMode;
  testId: string;
  testTitle: string;
  questions: Question[];
  answers: AnswerRecord[];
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
 * Reads one saved pending test. Returns null when it is missing, broken or
 * too old to resume.
 */
export function parsePendingAssessment(
  raw: string | null,
  now: number = Date.now(),
): PendingAssessment | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  if (!isSubmissionId(value.submissionId)) return null;
  const jobId =
    typeof value.jobId === "string" && value.jobId.length > 0 && value.jobId.length <= 100
      ? value.jobId
      : null;
  const createdAt =
    typeof value.createdAt === "number" && Number.isFinite(value.createdAt)
      ? value.createdAt
      : NaN;
  if (!Number.isFinite(createdAt)) return null;
  if (now - createdAt < -60_000 || now - createdAt > RESUMABLE_AGE_MS) return null;
  if (value.mode !== "full" && value.mode !== "quick") return null;
  if (typeof value.testId !== "string" || value.testId.length === 0) return null;
  if (typeof value.testTitle !== "string") return null;
  if (value.lang !== "en" && value.lang !== "vi") return null;
  if (
    !Array.isArray(value.questions) ||
    value.questions.length === 0 ||
    !value.questions.every(isQuestion)
  ) {
    return null;
  }
  if (
    !Array.isArray(value.answers) ||
    value.answers.length === 0 ||
    !value.answers.every(isAnswer)
  ) {
    return null;
  }
  return {
    submissionId: value.submissionId,
    jobId,
    createdAt,
    mode: value.mode,
    testId: value.testId,
    testTitle: value.testTitle,
    questions: value.questions as Question[],
    answers: value.answers as AnswerRecord[],
    lang: value.lang,
  };
}

/** Reads the pending test from this browser. Clears it when it is too old. */
export function readPendingAssessment(
  now: number = Date.now(),
): PendingAssessment | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PENDING_ASSESSMENT_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  const parsed = parsePendingAssessment(raw, now);
  if (!parsed) {
    try {
      window.localStorage.removeItem(PENDING_ASSESSMENT_KEY);
    } catch {
      // Storage can be blocked; nothing else to clean.
    }
  }
  return parsed;
}

/** Saves the pending test in this browser. */
export function savePendingAssessment(value: PendingAssessment): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_ASSESSMENT_KEY, JSON.stringify(value));
  } catch {
    // Storage can be blocked; scoring still works for this visit.
  }
}

/** Removes the pending test after its report is saved. */
export function clearPendingAssessment(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_ASSESSMENT_KEY);
  } catch {
    // Storage can be blocked.
  }
}
