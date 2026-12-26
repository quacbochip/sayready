import "server-only";

import { isSubmissionId } from "@/lib/assessment/submission-id";
import type { Lang } from "@/lib/i18n";
import type { Question, TestMode } from "@/lib/questions";
import type { AnswerRecord, SttProvider } from "@/lib/types";
import { quickQuestionsForTest } from "@/lib/tests/schema";
import { getTest } from "@/lib/tests/store";

const MAX_TRANSCRIPT_CHARS = 6000;
const MAX_TOTAL_CHARS = 30_000;
const ALLOWED_STT: readonly SttProvider[] = [
  "deepgram",
  "browser",
  "typed",
  "manual",
];

/** Validated input for the assessment endpoint. */
export interface AssessmentRequest {
  mode: TestMode;
  testId: string;
  testTitle: string;
  questions: Question[];
  answers: AnswerRecord[];
  lang: Lang;
  /** Random id per submitted test, used to avoid scoring the same test twice. */
  submissionId: string | null;
}

/** Result of validating an assessment request body. */
export type AssessmentValidationResult =
  | { ok: true; value: AssessmentRequest }
  | { ok: false; status: number; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function failure(status: number, error: string): AssessmentValidationResult {
  return { ok: false, status, error };
}

function isSttProvider(value: unknown): value is SttProvider {
  return (
    typeof value === "string" &&
    ALLOWED_STT.includes(value as SttProvider)
  );
}

function normalizeAnswer(item: Record<string, unknown>): AnswerRecord {
  const questionId = typeof item.questionId === "string" ? item.questionId : "";
  const transcript =
    typeof item.transcript === "string"
      ? item.transcript.replace(/\s+/g, " ").trim()
      : "";
  const source = item.source === "typed" ? "typed" : "voice";
  const rawDuration =
    typeof item.durationSec === "number" && Number.isFinite(item.durationSec)
      ? item.durationSec
      : 0;
  const durationSec =
    source === "typed" ? 0 : Math.min(180, Math.max(0, rawDuration));
  const stt: SttProvider = isSttProvider(item.stt)
    ? item.stt
    : source === "typed"
      ? "typed"
      : "browser";
  const confidence =
    source === "voice" &&
    typeof item.confidence === "number" &&
    Number.isFinite(item.confidence)
      ? Math.min(1, Math.max(0, item.confidence))
      : null;

  return {
    questionId,
    transcript,
    durationSec,
    source,
    stt,
    confidence,
  };
}

function validateAnswers(
  answers: unknown,
  expectedIds: string[],
): { ok: true; answers: AnswerRecord[] } | { ok: false; status: number; error: string } {
  if (!Array.isArray(answers) || answers.length === 0) {
    return { ok: false, status: 400, error: "Add at least one answer before scoring." };
  }
  if (answers.length > expectedIds.length) {
    return { ok: false, status: 400, error: "Too many answers." };
  }

  const normalized: AnswerRecord[] = [];
  const seenIds = new Set<string>();
  let totalChars = 0;

  for (const item of answers) {
    if (!isRecord(item)) {
      return {
        ok: false,
        status: 400,
        error: "One of the answers is not valid.",
      };
    }
    const questionId =
      typeof item.questionId === "string" ? item.questionId : "";
    if (!questionId || !expectedIds.includes(questionId)) {
      return {
        ok: false,
        status: 400,
        error: "One of the questions is not part of this test.",
      };
    }
    if (seenIds.has(questionId)) {
      return {
        ok: false,
        status: 400,
        error: "Each question can only be answered once.",
      };
    }
    seenIds.add(questionId);

    const answer = normalizeAnswer(item);
    if (!answer.transcript) {
      return {
        ok: false,
        status: 400,
        error: "Every answer needs a transcript before scoring.",
      };
    }
    if (answer.transcript.length > MAX_TRANSCRIPT_CHARS) {
      return {
        ok: false,
        status: 400,
        error: "One answer is too long. Keep answers under 6,000 characters.",
      };
    }
    totalChars += answer.transcript.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return {
        ok: false,
        status: 413,
        error: "The combined answers are too long to score.",
      };
    }
    normalized.push(answer);
  }

  if (
    normalized.length !== expectedIds.length ||
    expectedIds.some((id) => !seenIds.has(id))
  ) {
    return {
      ok: false,
      status: 400,
      error: "Please answer every question before scoring.",
    };
  }

  // Keep report feedback in test order.
  const answersById = new Map(
    normalized.map((answer) => [answer.questionId, answer]),
  );
  const ordered = expectedIds
    .map((id) => answersById.get(id))
    .filter((answer): answer is AnswerRecord => answer !== undefined);

  return { ok: true, answers: ordered };
}

/**
 * Reads and validates the JSON body for POST /api/assess.
 * Loads the test from the store so admin-managed questions can be scored.
 */
export async function parseAssessmentRequest(
  request: Request,
): Promise<AssessmentValidationResult> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "Send a valid JSON body.");
  }
  if (!isRecord(body)) return failure(400, "Send a valid JSON body.");

  const mode = body.mode;
  if (mode !== "full" && mode !== "quick") {
    return failure(400, "Choose either the full mock test or quick practice.");
  }
  const testMode: TestMode = mode;

  const testId = typeof body.testId === "string" ? body.testId.trim() : "";
  if (!testId) {
    return failure(400, "Choose a test before starting.");
  }

  let test;
  try {
    test = await getTest(testId);
  } catch (error) {
    console.error(
      "Could not load the test for scoring.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return failure(503, "We could not load this test. Please try again.");
  }
  if (!test) {
    return failure(400, "This test is no longer available. Pick another test.");
  }

  const questions =
    testMode === "quick"
      ? quickQuestionsForTest(test.questions)
      : test.questions;
  const expectedIds = questions.map((question) => question.id);
  const checked = validateAnswers(body.answers, expectedIds);
  if (!checked.ok) {
    return failure(checked.status, checked.error);
  }

  const rawSubmission =
    typeof body.submissionId === "string"
      ? body.submissionId.trim().toLowerCase()
      : "";

  return {
    ok: true,
    value: {
      mode: testMode,
      testId: test.id,
      testTitle: test.title,
      questions,
      answers: checked.answers,
      lang: body.lang === "vi" ? "vi" : "en",
      submissionId: isSubmissionId(rawSubmission) ? rawSubmission : null,
    },
  };
}
