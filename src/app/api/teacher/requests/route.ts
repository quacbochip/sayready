import { NextResponse } from "next/server";

import { isClientId } from "@/lib/client-id";
import { hasDatabase } from "@/lib/db";
import { isEmailConfigured } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import { clientIdentifier, consumeLimit } from "@/lib/rate-limit";
import { teacherStorageReady } from "@/lib/teacher/audio-storage";
import { verifyTurnstile } from "@/lib/turnstile/server";
import {
  createTeacherRequest,
  purgeExpiredTeacherAudio,
  TeacherStoreError,
  type TeacherRequestAnswer,
} from "@/lib/teacher/store";
import {
  EMAIL_PATTERN,
  QUESTION_ID_PATTERN,
  TEACHER_DAILY_REQUEST_LIMIT,
  validateTeacherAudioList,
} from "@/lib/teacher/validation";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_REQUEST_BYTES = 400_000;
const MAX_ANSWERS = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAnswers(value: unknown): TeacherRequestAnswer[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_ANSWERS) {
    return null;
  }
  const answers: TeacherRequestAnswer[] = [];
  for (const item of value) {
    if (!isRecord(item)) return null;
    const questionId =
      typeof item.questionId === "string" ? item.questionId.trim() : "";
    const transcript =
      typeof item.transcript === "string" ? item.transcript.trim() : "";
    const source = item.source === "typed" ? "typed" : "voice";
    const durationSec =
      typeof item.durationSec === "number" && Number.isFinite(item.durationSec)
        ? Math.max(0, Math.min(600, item.durationSec))
        : 0;
    const stt = typeof item.stt === "string" ? item.stt.slice(0, 20) : "";
    if (!QUESTION_ID_PATTERN.test(questionId)) return null;
    if (transcript.length === 0 || transcript.length > 6000) return null;
    answers.push({ questionId, transcript, source, durationSec, stt });
  }
  return answers;
}

/**
 * POST /api/teacher/requests
 * Creates one free teacher review request after the student enters an email
 * and agrees that the saved recordings may be shared with a teacher.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!hasDatabase() || !teacherStorageReady() || !isEmailConfigured()) {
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
      { error: "This browser cannot send a request.", code: "client_required" },
      { status: 400, headers: NO_STORE },
    );
  }
  const bot = await verifyTurnstile(request);
  if (!bot.ok) {
    return NextResponse.json(
      {
        error: "Bot check failed. Please reload the page and try again.",
        code: "bot_check_failed",
      },
      { status: 403, headers: NO_STORE },
    );
  }

  const usage = await consumeLimit(
    "teacher-request-daily",
    clientIdentifier(request),
    TEACHER_DAILY_REQUEST_LIMIT,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error:
          "You have reached the daily limit for teacher requests. Please try again tomorrow.",
        code: "rate_limited",
      },
      { status: 429, headers: NO_STORE },
    );
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Invalid request.", code: "request_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (raw.length > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { error: "This test is too large to send.", code: "too_large" },
      { status: 413, headers: NO_STORE },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) throw new Error("bad");
    body = parsed;
  } catch {
    return NextResponse.json(
      { error: "Invalid request.", code: "request_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address.", code: "email_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (body.consent !== true) {
    return NextResponse.json(
      {
        error: "Please agree to share your recordings for teacher scoring.",
        code: "consent_required",
      },
      { status: 400, headers: NO_STORE },
    );
  }

  const report = body.report;
  if (
    !isRecord(report) ||
    typeof report.id !== "string" ||
    report.id.trim().length === 0 ||
    report.id.length > 100 ||
    typeof report.overall !== "number" ||
    !Number.isFinite(report.overall)
  ) {
    return NextResponse.json(
      { error: "Invalid report.", code: "report_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const answers = parseAnswers(body.answers);
  if (!answers) {
    return NextResponse.json(
      { error: "Invalid answers.", code: "answers_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const audio = validateTeacherAudioList(body.audio, clientId);
  if (!audio) {
    return NextResponse.json(
      { error: "The saved recordings are not valid.", code: "audio_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }
  const answeredIds = new Set(answers.map((item) => item.questionId));
  if (audio.some((item) => !answeredIds.has(item.questionId))) {
    return NextResponse.json(
      { error: "The saved recordings are not valid.", code: "audio_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    void purgeExpiredTeacherAudio().catch(() => {});
    const id = await createTeacherRequest({
      email,
      lang: body.lang === "vi" ? "vi" : "en",
      mode: report.mode === "quick" ? "quick" : "full",
      testTitle:
        typeof report.testTitle === "string" && report.testTitle.trim()
          ? report.testTitle.trim().slice(0, 200)
          : null,
      reportId: report.id.trim(),
      report,
      answers,
      audio,
      clientId,
    });
    return NextResponse.json({ ok: true, id }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof TeacherStoreError) {
      return NextResponse.json(
        { error: error.message, code: "request_failed" },
        { status: error.status, headers: NO_STORE },
      );
    }
    console.error(
      "Could not create a teacher request.",
      error instanceof Error ? error.name : "UnknownError",
    );
    captureServerError(
      error instanceof Error ? error : new Error("Teacher request failed"),
      { route: "/api/teacher/requests" },
    );
    return NextResponse.json(
      { error: "We could not send your request. Please try again.", code: "request_failed" },
      { status: 500, headers: NO_STORE },
    );
  }
}
