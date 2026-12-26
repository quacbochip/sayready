import { NextResponse } from "next/server";

import { deleteClientAttempts } from "@/lib/attempts/store";
import { isClientId } from "@/lib/client-id";
import { hasDatabase } from "@/lib/db";
import { captureServerError } from "@/lib/observability";
import { clientIdentifier, consumeLimit } from "@/lib/rate-limit";
import { deleteClientTeacherData } from "@/lib/teacher/store";
import { verifyTurnstile } from "@/lib/turnstile/server";

const NO_STORE = { "Cache-Control": "no-store" };
const DAILY_DELETE_LIMIT = 10;

/**
 * POST /api/delete-my-data deletes the saved tests and the teacher review
 * requests and recordings linked to the browser id in x-saythi-client.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const clientId =
    request.headers.get("x-saythi-client")?.trim().toLowerCase() ?? "";
  if (!isClientId(clientId)) {
    return NextResponse.json(
      {
        error: "This browser has no saved data.",
        code: "client_required",
      },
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
    "delete-data-daily",
    clientIdentifier(request),
    DAILY_DELETE_LIMIT,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error: "Too many deletion requests today. Please try again tomorrow.",
        code: "rate_limited",
      },
      { status: 429, headers: NO_STORE },
    );
  }

  if (!hasDatabase()) {
    return NextResponse.json(
      { ok: true, deleted: { tests: 0, teacherRequests: 0, recordings: 0 } },
      { headers: NO_STORE },
    );
  }

  try {
    const tests = await deleteClientAttempts(clientId);
    const teacher = await deleteClientTeacherData(clientId);
    return NextResponse.json(
      {
        ok: true,
        deleted: {
          tests,
          teacherRequests: teacher.requests,
          recordings: teacher.recordings,
        },
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error(
      "Could not delete browser data.",
      error instanceof Error ? error.name : "UnknownError",
    );
    captureServerError(
      error instanceof Error ? error : new Error("Delete data failed"),
      { route: "/api/delete-my-data" },
    );
    return NextResponse.json(
      {
        error: "We could not delete your data just now. Please try again.",
        code: "delete_failed",
      },
      { status: 500, headers: NO_STORE },
    );
  }
}
