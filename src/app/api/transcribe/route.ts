import { NextResponse } from "next/server";

import { transcribeRecording } from "@/lib/transcription/service";

/** Handles POST /api/transcribe and returns a transcript with confidence data. */
export async function POST(request: Request): Promise<NextResponse> {
  const result = await transcribeRecording(request);
  if (!result.ok) {
    return NextResponse.json(result.body, { status: result.status });
  }
  return NextResponse.json(result.value);
}
