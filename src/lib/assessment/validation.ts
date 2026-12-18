import { getQuestionsForMode, type TestMode } from "@/lib/questions";
import type { AnswerRecord, SttProvider } from "@/lib/types";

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
  answers: AnswerRecord[];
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

/**
 * Validates a parsed JSON body for POST /api/assess.
 * Returns normalized answers in test order, or a status and error message.
 */
export function validateAssessmentRequest(
  body: unknown,
): AssessmentValidationResult {
  if (!isRecord(body)) return failure(400, "Send a valid JSON body.");

  const mode = body.mode;
  if (mode !== "full" && mode !== "quick") {
    return failure(400, "Choose either the full mock test or quick practice.");
  }
  const testMode: TestMode = mode;

  if (!Array.isArray(body.answers) || body.answers.length === 0) {
    return failure(400, "Add at least one answer before scoring.");
  }
  if (body.answers.length > 10) {
    return failure(400, "Too many answers.");
  }

  const expected = getQuestionsForMode(testMode);
  const expectedIds = expected.map((question) => question.id);
  const normalized: AnswerRecord[] = [];
  const seenIds = new Set<string>();
  let totalChars = 0;

  for (const item of body.answers) {
    if (!isRecord(item)) {
      return failure(400, "One of the answers is not valid.");
    }
    const questionId =
      typeof item.questionId === "string" ? item.questionId : "";
    if (!questionId || !expectedIds.includes(questionId)) {
      return failure(400, "One of the questions is not part of this test.");
    }
    if (seenIds.has(questionId)) {
      return failure(400, "Each question can only be answered once.");
    }
    seenIds.add(questionId);

    const answer = normalizeAnswer(item);
    if (!answer.transcript) {
      return failure(400, "Every answer needs a transcript before scoring.");
    }
    if (answer.transcript.length > MAX_TRANSCRIPT_CHARS) {
      return failure(
        400,
        "One answer is too long. Keep answers under 6,000 characters.",
      );
    }
    totalChars += answer.transcript.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return failure(413, "The combined answers are too long to score.");
    }
    normalized.push(answer);
  }

  if (
    normalized.length !== expectedIds.length ||
    expectedIds.some((id) => !seenIds.has(id))
  ) {
    return failure(400, "Please answer every question before scoring.");
  }

  // Keep report feedback in test order.
  const answersById = new Map(
    normalized.map((answer) => [answer.questionId, answer]),
  );
  const ordered = expectedIds
    .map((id) => answersById.get(id))
    .filter((answer): answer is AnswerRecord => answer !== undefined);

  return { ok: true, value: { mode: testMode, answers: ordered } };
}

/**
 * Reads the JSON body from a Request and validates it for assessment.
 * Invalid JSON returns the same validation failure shape as bad fields.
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
  return validateAssessmentRequest(body);
}
