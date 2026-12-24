import { NextResponse } from "next/server";

import { getQuestionAudio } from "@/lib/tts/question-audio";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/questions/audio?testId=...&questionId=... returns the examiner MP3
 * for one test question. The MP3 is made once and kept in the server cache.
 * It returns 404 when no audio is ready, so the app can use browser speech.
 */
export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const testId = params.get("testId")?.trim() ?? "";
  const questionId = params.get("questionId")?.trim() ?? "";
  if (!testId || !questionId) {
    return NextResponse.json(
      { error: "Add testId and questionId.", code: "bad_request" },
      { status: 400, headers: NO_STORE },
    );
  }
  try {
    const result = await getQuestionAudio(testId, questionId);
    if (!result) {
      return NextResponse.json(
        { error: "No audio is ready for this question.", code: "audio_unavailable" },
        { status: 404, headers: NO_STORE },
      );
    }
    const bytes = new Uint8Array(result.audio);
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error(
      "Could not load question audio.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "Could not load question audio.", code: "audio_error" },
      { status: 500, headers: NO_STORE },
    );
  }
}
