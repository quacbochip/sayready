import { clientIdHeaders, getClientId } from "@/lib/client-id";
import {
  TEACHER_AUDIO_MAX_BYTES,
  isTeacherAudioObjectKey,
  teacherAudioMime,
  type TeacherAudioRef,
} from "@/lib/teacher/validation";

const AUDIO_KEY = "saythi:v1:teacher-audio";
const REQUESTED_KEY = "saythi:v1:teacher-requested";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked; the in-memory flow still works.
  }
}

function looksLikeAudioRef(value: unknown): value is TeacherAudioRef {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.questionId === "string" &&
    typeof item.key === "string" &&
    isTeacherAudioObjectKey(item.key) &&
    typeof item.mime === "string" &&
    typeof item.sizeBytes === "number" &&
    typeof item.durationSec === "number"
  );
}

/** Saved recordings for the current test, newest last. */
export function readTeacherAudio(): TeacherAudioRef[] {
  const value = readJson<unknown>(AUDIO_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter(looksLikeAudioRef);
}

/** Adds one saved recording to the list for the current test. */
export function addTeacherAudio(ref: TeacherAudioRef): void {
  const current = readTeacherAudio().filter((item) => item.key !== ref.key);
  current.push(ref);
  writeJson(AUDIO_KEY, current.slice(-12));
}

/** Clears saved recording links (used when a new test starts). */
export function clearTeacherAudio(): void {
  writeJson(AUDIO_KEY, []);
}

/** True when this browser already sent a teacher request for this report. */
export function hasTeacherRequest(reportId: string): boolean {
  const value = readJson<Record<string, string>>(REQUESTED_KEY, {});
  return Boolean(value && typeof value === "object" && value[reportId]);
}

/** Remembers that a teacher request was sent for this report. */
export function markTeacherRequest(reportId: string, requestId: string): void {
  const value = readJson<Record<string, string>>(REQUESTED_KEY, {});
  const next = value && typeof value === "object" ? value : {};
  next[reportId] = requestId;
  const keys = Object.keys(next).slice(-30);
  const trimmed: Record<string, string> = {};
  for (const key of keys) trimmed[key] = next[key];
  writeJson(REQUESTED_KEY, trimmed);
}

/**
 * Uploads one recorded answer for the teacher review. Returns the saved
 * reference, or null when storage is blocked or the upload fails.
 */
export async function uploadTeacherAudio(
  blob: Blob,
  questionId: string,
  durationSec: number,
): Promise<TeacherAudioRef | null> {
  if (!getClientId()) return null;
  if (blob.size <= 0 || blob.size > TEACHER_AUDIO_MAX_BYTES) return null;
  const mime = teacherAudioMime(blob.type || "audio/webm");
  if (!mime) return null;
  const roundedDuration = Number.isFinite(durationSec)
    ? Math.round(Math.max(0, Math.min(600, durationSec)) * 10) / 10
    : 0;
  try {
    const response = await fetch(
      `/api/teacher/audio?questionId=${encodeURIComponent(questionId)}&durationSec=${roundedDuration}`,
      {
        method: "POST",
        headers: { "Content-Type": mime, ...clientIdHeaders() },
        body: blob,
      },
    );
    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as {
      key?: unknown;
      mime?: unknown;
      sizeBytes?: unknown;
    } | null;
    if (
      !data ||
      typeof data.key !== "string" ||
      typeof data.mime !== "string" ||
      typeof data.sizeBytes !== "number"
    ) {
      return null;
    }
    const ref: TeacherAudioRef = {
      questionId,
      key: data.key,
      mime: data.mime,
      sizeBytes: data.sizeBytes,
      durationSec: roundedDuration,
    };
    addTeacherAudio(ref);
    return ref;
  } catch {
    return null;
  }
}

/** Picks the newest saved recording for each given question id. */
export function teacherAudioForQuestions(
  questionIds: string[],
): TeacherAudioRef[] {
  const wanted = new Set(questionIds);
  const latest = new Map<string, TeacherAudioRef>();
  for (const ref of readTeacherAudio()) {
    if (wanted.has(ref.questionId)) latest.set(ref.questionId, ref);
  }
  return [...latest.values()];
}
