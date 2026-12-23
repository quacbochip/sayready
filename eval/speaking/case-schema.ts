import { getQuestionsForMode, type TestMode } from "@/lib/questions";
import type { AnswerRecord, CriterionKey, SttProvider } from "@/lib/types";

export const CASE_CRITERIA: readonly CriterionKey[] = [
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
];

/** Human reference bands for one case. Each value may be null when not rated. */
export type HumanBands = Record<CriterionKey, number | null>;

/** One speaking evaluation case. */
export interface SpeakingCase {
  id: string;
  title: string;
  mode: TestMode;
  lang: "en" | "vi";
  testId: string;
  notes?: string;
  answers: AnswerRecord[];
  human: HumanBands | null;
  rater?: string;
}

export type CaseValidationResult =
  | { ok: true; value: SpeakingCase }
  | { ok: false; errors: string[] };

const ALLOWED_STT: readonly SttProvider[] = ["deepgram", "browser", "typed", "manual"];
const ID_PATTERN = /^[a-z0-9][a-z0-9-_]*$/;
const MAX_DURATION_SEC = 180;
// Phase 1 only supports the built-in default test, because custom admin tests
// need the test store (database or local data file).
const DEFAULT_TEST_ID = "default";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHalfBand(value: number): boolean {
  const doubled = value * 2;
  return Math.abs(doubled - Math.round(doubled)) < 1e-9;
}

function validateHuman(raw: unknown, errors: string[]): HumanBands | null {
  if (raw === undefined || raw === null) return null;
  if (!isRecord(raw)) {
    errors.push("human must be an object with the four criteria or null.");
    return null;
  }
  const bands = {} as HumanBands;
  for (const key of CASE_CRITERIA) {
    if (!(key in raw)) {
      errors.push(`human.${key} is missing.`);
      bands[key] = null;
      continue;
    }
    const value = raw[key];
    if (value === null) {
      bands[key] = null;
      continue;
    }
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 9 ||
      !isHalfBand(value)
    ) {
      errors.push(`human.${key} must be a half band from 0 to 9, or null.`);
      bands[key] = null;
      continue;
    }
    bands[key] = value;
  }
  return bands;
}

/**
 * Validates a speaking evaluation case.
 * The answers must cover every question of the chosen mode exactly once.
 */
export function validateSpeakingCase(raw: unknown): CaseValidationResult {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { ok: false, errors: ["A case must be a JSON object."] };
  }

  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  if (!id || !ID_PATTERN.test(id)) {
    errors.push("id must use lowercase letters, numbers, dashes or underscores.");
  }

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title) errors.push("title is required.");

  const mode = raw.mode;
  if (mode !== "full" && mode !== "quick") {
    errors.push("mode must be \"full\" or \"quick\".");
  }
  const testMode: TestMode = mode === "full" ? "full" : "quick";

  const lang = raw.lang === undefined ? "en" : raw.lang;
  if (lang !== "en" && lang !== "vi") {
    errors.push("lang must be \"en\" or \"vi\".");
  }

  const testId = raw.testId === undefined ? DEFAULT_TEST_ID : raw.testId;
  if (testId !== DEFAULT_TEST_ID) {
    errors.push(`testId must be "${DEFAULT_TEST_ID}" in Phase 1 (custom tests are not supported yet).`);
  }

  if (raw.notes !== undefined && typeof raw.notes !== "string") {
    errors.push("notes must be a string.");
  }
  if (raw.rater !== undefined && typeof raw.rater !== "string") {
    errors.push("rater must be a string.");
  }

  const human = validateHuman(raw.human, errors);

  const expectedIds = getQuestionsForMode(testMode).map((question) => question.id);
  const answers: AnswerRecord[] = [];
  const byId = new Map<string, AnswerRecord>();

  if (!Array.isArray(raw.answers)) {
    errors.push("answers must be an array.");
  } else {
    if (raw.answers.length !== expectedIds.length) {
      errors.push(
        `answers must contain exactly ${expectedIds.length} answers for mode "${testMode}".`,
      );
    }
    raw.answers.forEach((item, index) => {
      const label = `answers[${index}]`;
      if (!isRecord(item)) {
        errors.push(`${label} must be an object.`);
        return;
      }
      const questionId = typeof item.questionId === "string" ? item.questionId.trim() : "";
      if (!questionId) {
        errors.push(`${label}.questionId is required.`);
      } else if (!expectedIds.includes(questionId)) {
        errors.push(`${label}.questionId "${questionId}" is not part of mode "${testMode}".`);
      } else if (byId.has(questionId)) {
        errors.push(`${label}.questionId "${questionId}" is duplicated.`);
      }

      const transcript =
        typeof item.transcript === "string"
          ? item.transcript.replace(/\s+/g, " ").trim()
          : "";
      if (!transcript) errors.push(`${label}.transcript is required.`);

      const source = item.source;
      if (source !== "voice" && source !== "typed") {
        errors.push(`${label}.source must be "voice" or "typed".`);
      }

      const stt = item.stt;
      if (typeof stt !== "string" || !ALLOWED_STT.includes(stt as SttProvider)) {
        errors.push(`${label}.stt must be deepgram, browser, typed or manual.`);
      } else if (source === "typed" && stt !== "typed") {
        errors.push(`${label}.stt must be "typed" for a typed answer.`);
      } else if (source === "voice" && stt === "typed") {
        errors.push(`${label}.stt must not be "typed" for a voice answer.`);
      }

      const durationSec = item.durationSec;
      if (
        typeof durationSec !== "number" ||
        !Number.isFinite(durationSec) ||
        durationSec < 0 ||
        durationSec > MAX_DURATION_SEC
      ) {
        errors.push(`${label}.durationSec must be a number from 0 to ${MAX_DURATION_SEC}.`);
      } else if (source === "typed" && durationSec !== 0) {
        errors.push(`${label}.durationSec must be 0 for a typed answer.`);
      }

      const confidence = item.confidence;
      if (
        confidence !== undefined &&
        confidence !== null &&
        (typeof confidence !== "number" ||
          !Number.isFinite(confidence) ||
          confidence < 0 ||
          confidence > 1)
      ) {
        errors.push(`${label}.confidence must be null or a number from 0 to 1.`);
      } else if (source === "typed" && confidence !== undefined && confidence !== null) {
        errors.push(`${label}.confidence must be null for a typed answer.`);
      }

      if (
        questionId &&
        expectedIds.includes(questionId) &&
        !byId.has(questionId) &&
        transcript &&
        (source === "voice" || source === "typed") &&
        typeof stt === "string" &&
        ALLOWED_STT.includes(stt as SttProvider) &&
        typeof durationSec === "number" &&
        Number.isFinite(durationSec) &&
        durationSec >= 0 &&
        durationSec <= MAX_DURATION_SEC
      ) {
        const answer: AnswerRecord = {
          questionId,
          transcript,
          durationSec,
          source,
          stt: stt as SttProvider,
          confidence:
            typeof confidence === "number" && Number.isFinite(confidence)
              ? confidence
              : null,
        };
        byId.set(questionId, answer);
      }
    });

    for (const questionId of expectedIds) {
      if (!byId.has(questionId)) {
        errors.push(`answers is missing question "${questionId}".`);
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  // Keep test order so the runner matches buildPracticeReport input order.
  const ordered = expectedIds
    .map((questionId) => byId.get(questionId))
    .filter((answer): answer is AnswerRecord => answer !== undefined);
  answers.push(...ordered);

  return {
    ok: true,
    value: {
      id,
      title,
      mode: testMode,
      lang: lang as "en" | "vi",
      testId: testId as string,
      ...(typeof raw.notes === "string" && raw.notes.trim()
        ? { notes: raw.notes.trim() }
        : {}),
      answers,
      human,
      ...(typeof raw.rater === "string" && raw.rater.trim()
        ? { rater: raw.rater.trim() }
        : {}),
    },
  };
}
