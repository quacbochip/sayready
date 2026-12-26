/** Shared constants and checks for the optional real teacher review. */

export const TEACHER_AUDIO_MAX_BYTES = 8 * 1024 * 1024;
export const TEACHER_AUDIO_MAX_FILES = 10;
export const TEACHER_RETENTION_DAYS = 30;
export const TEACHER_DAILY_REQUEST_LIMIT = 2;
export const TEACHER_DAILY_UPLOAD_LIMIT = 30;

export const TEACHER_CRITERIA = [
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
] as const;

export type TeacherCriterionKey = (typeof TEACHER_CRITERIA)[number];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const QUESTION_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One recorded answer saved for the teacher, as stored in the request. */
export interface TeacherAudioRef {
  questionId: string;
  key: string;
  mime: string;
  sizeBytes: number;
  durationSec: number;
}

/** What the teacher enters for one request. */
export interface TeacherScore {
  overall: number;
  criteria: Record<TeacherCriterionKey, number>;
  feedback: string;
  teacherName?: string;
}

export type TeacherAudioMime = "audio/webm" | "audio/mp4" | "audio/ogg";

const EXT_BY_MIME: Record<TeacherAudioMime, string> = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/ogg": "ogg",
};

/** Returns the base audio type for a recorder value, or null when not allowed. */
export function teacherAudioMime(value: string): TeacherAudioMime | null {
  const base = value.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "audio/webm" || base === "audio/mp4" || base === "audio/ogg") {
    return base;
  }
  return null;
}

/** Object key for one teacher recording in the private bucket. */
export function teacherAudioObjectKey(
  clientId: string,
  id: string,
  mime: TeacherAudioMime,
): string {
  return `teacher/${clientId.toLowerCase()}/${id}.${EXT_BY_MIME[mime]}`;
}

/** True when the value looks like a teacher recording object key. */
export function isTeacherAudioObjectKey(value: string): boolean {
  return /^teacher\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webm|mp4|ogg)$/.test(value);
}

/** True when the key belongs to this browser id. */
export function isTeacherAudioKeyForClient(
  key: string,
  clientId: string,
): boolean {
  if (!isTeacherAudioObjectKey(key) || !UUID_PATTERN.test(clientId)) return false;
  return key.startsWith(`teacher/${clientId.toLowerCase()}/`);
}

/** True when the value is a band from 0 to 9 in 0.5 steps. */
export function isBandValue(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 9 &&
    Math.round(value * 2) === value * 2
  );
}

/** Checks the list of saved recordings sent with a teacher request. */
export function validateTeacherAudioList(
  value: unknown,
  clientId: string,
): TeacherAudioRef[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  if (value.length > TEACHER_AUDIO_MAX_FILES) return null;
  if (!UUID_PATTERN.test(clientId)) return null;
  const seenKeys = new Set<string>();
  const seenQuestions = new Set<string>();
  const refs: TeacherAudioRef[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const entry = item as Record<string, unknown>;
    const questionId =
      typeof entry.questionId === "string" ? entry.questionId.trim() : "";
    const key = typeof entry.key === "string" ? entry.key.trim() : "";
    const mime = typeof entry.mime === "string" ? teacherAudioMime(entry.mime) : null;
    const sizeBytes = entry.sizeBytes;
    const durationSec = entry.durationSec;
    if (!QUESTION_ID_PATTERN.test(questionId)) return null;
    if (!isTeacherAudioKeyForClient(key, clientId)) return null;
    if (!mime) return null;
    if (
      typeof sizeBytes !== "number" ||
      !Number.isSafeInteger(sizeBytes) ||
      sizeBytes <= 0 ||
      sizeBytes > TEACHER_AUDIO_MAX_BYTES
    ) {
      return null;
    }
    if (
      typeof durationSec !== "number" ||
      !Number.isFinite(durationSec) ||
      durationSec < 0 ||
      durationSec > 600
    ) {
      return null;
    }
    if (seenKeys.has(key) || seenQuestions.has(questionId)) return null;
    seenKeys.add(key);
    seenQuestions.add(questionId);
    refs.push({ questionId, key, mime, sizeBytes, durationSec });
  }
  return refs;
}

/** Checks the score form the admin sends for one teacher request. */
export function validateTeacherScore(
  input: unknown,
): { ok: true; score: TeacherScore } | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Send a valid score." };
  }
  const body = input as Record<string, unknown>;
  if (!isBandValue(body.overall)) {
    return { ok: false, error: "Overall band must be 0 to 9 in 0.5 steps." };
  }
  if (!body.criteria || typeof body.criteria !== "object") {
    return { ok: false, error: "Enter all four criterion bands." };
  }
  const rawCriteria = body.criteria as Record<string, unknown>;
  const criteria = {} as Record<TeacherCriterionKey, number>;
  for (const key of TEACHER_CRITERIA) {
    const value = rawCriteria[key];
    if (!isBandValue(value)) {
      return { ok: false, error: "Criterion bands must be 0 to 9 in 0.5 steps." };
    }
    criteria[key] = value;
  }
  const feedback =
    typeof body.feedback === "string" ? body.feedback.trim() : "";
  if (feedback.length < 10 || feedback.length > 5000) {
    return { ok: false, error: "Write feedback between 10 and 5000 characters." };
  }
  const teacherName =
    typeof body.teacherName === "string" ? body.teacherName.trim() : "";
  if (teacherName.length > 80) {
    return { ok: false, error: "Teacher name is too long." };
  }
  return {
    ok: true,
    score: {
      overall: body.overall,
      criteria,
      feedback,
      ...(teacherName ? { teacherName } : {}),
    },
  };
}
