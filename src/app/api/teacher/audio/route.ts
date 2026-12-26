import { NextResponse } from "next/server";

import { isClientId } from "@/lib/client-id";
import { hasDatabase } from "@/lib/db";
import { captureServerError } from "@/lib/observability";
import { clientIdentifier, consumeLimit } from "@/lib/rate-limit";
import {
  deleteTeacherAudioObject,
  putTeacherAudio,
  teacherStorageReady,
} from "@/lib/teacher/audio-storage";
import { recordTeacherUpload, TeacherStoreError } from "@/lib/teacher/store";
import {
  QUESTION_ID_PATTERN,
  TEACHER_AUDIO_MAX_BYTES,
  TEACHER_DAILY_UPLOAD_LIMIT,
  teacherAudioMime,
} from "@/lib/teacher/validation";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/teacher/audio?questionId=...&durationSec=...
 * Saves one recorded answer in the private bucket for the optional teacher
 * review. The body is the audio file itself.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!teacherStorageReady() || !hasDatabase()) {
    return NextResponse.json(
      {
        error: "Teacher review is not available right now.",
        code: "teacher_unavailable",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const clientId = request.headers.get("x-saythi-client")?.trim() ?? "";
  if (!isClientId(clientId)) {
    return NextResponse.json(
      { error: "This browser cannot save recordings.", code: "client_required" },
      { status: 400, headers: NO_STORE },
    );
  }

  const mime = teacherAudioMime(request.headers.get("content-type") ?? "");
  if (!mime) {
    return NextResponse.json(
      { error: "This audio format is not supported.", code: "mime_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const url = new URL(request.url);
  const questionId = (url.searchParams.get("questionId") ?? "").trim();
  if (!QUESTION_ID_PATTERN.test(questionId)) {
    return NextResponse.json(
      { error: "Invalid question.", code: "question_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }
  const rawDuration = Number(url.searchParams.get("durationSec"));
  const durationSec =
    Number.isFinite(rawDuration) && rawDuration >= 0 && rawDuration <= 600
      ? Math.round(rawDuration * 10) / 10
      : 0;

  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > TEACHER_AUDIO_MAX_BYTES) {
    return NextResponse.json(
      { error: "Recording is too large.", code: "audio_too_large" },
      { status: 413, headers: NO_STORE },
    );
  }

  const usage = await consumeLimit(
    "teacher-audio-daily",
    clientIdentifier(request),
    TEACHER_DAILY_UPLOAD_LIMIT,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error: "Too many recordings saved today. Please try again tomorrow.",
        code: "rate_limited",
      },
      { status: 429, headers: NO_STORE },
    );
  }

  let bytes: ArrayBuffer;
  try {
    bytes = await request.arrayBuffer();
  } catch {
    return NextResponse.json(
      { error: "Invalid recording.", code: "audio_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (bytes.byteLength === 0 || bytes.byteLength > TEACHER_AUDIO_MAX_BYTES) {
    return NextResponse.json(
      { error: "Recording size is not valid.", code: "audio_too_large" },
      { status: bytes.byteLength === 0 ? 400 : 413, headers: NO_STORE },
    );
  }

  const stored = await putTeacherAudio({
    clientId,
    mimeValue: mime,
    bytes,
  });
  if (!stored) {
    captureServerError(new Error("Teacher audio upload failed"), {
      route: "/api/teacher/audio",
    });
    return NextResponse.json(
      { error: "We could not save the recording.", code: "upload_failed" },
      { status: 502, headers: NO_STORE },
    );
  }

  try {
    await recordTeacherUpload(stored.key, clientId);
  } catch (error) {
    // No retention record means the file would never be cleaned up.
    await deleteTeacherAudioObject(stored.key);
    if (error instanceof TeacherStoreError) {
      return NextResponse.json(
        { error: error.message, code: "teacher_unavailable" },
        { status: error.status, headers: NO_STORE },
      );
    }
    console.error(
      "Could not record a teacher upload.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not save the recording.", code: "upload_failed" },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      key: stored.key,
      mime: stored.mime,
      sizeBytes: stored.sizeBytes,
      questionId,
      durationSec,
    },
    { headers: NO_STORE },
  );
}
