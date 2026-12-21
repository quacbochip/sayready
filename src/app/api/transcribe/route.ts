import { NextResponse } from "next/server";

import { transcribeRecording } from "@/lib/transcription/service";
import { verifyTurnstile } from "@/lib/turnstile/server";

/** Handles POST /api/transcribe and returns a transcript with confidence data. */
export async function POST(request: Request): Promise<NextResponse> {
  const bot = await verifyTurnstile(request);
  if (!bot.ok) {
    return NextResponse.json(
      { error: "Bot check failed. Please reload the page and try again.", code: "bot_check_failed" },
      { status: 403 },
    );
  }
  const result = await transcribeRecording(request);
  if (!result.ok) {
    return NextResponse.json(result.body, { status: result.status });
  }
  return NextResponse.json(result.value);
}
