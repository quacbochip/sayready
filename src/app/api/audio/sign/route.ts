import { NextResponse } from "next/server";

import {
  audioFileExists,
  audioUrlTtlSeconds,
  isAudioKey,
  isAudioKind,
  signAudioUrl,
} from "@/lib/audio-signing";
import { s3Enabled } from "@/lib/s3-audio";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/audio/sign returns a short-lived signed link to one question or
 * guide MP3 file. The key is the file name without ".mp3".
 */
export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") ?? "";
  const key = searchParams.get("key") ?? "";
  if (!isAudioKind(kind) || !isAudioKey(key)) {
    return NextResponse.json(
      { error: "Send a valid audio kind and key." },
      { status: 400, headers: NO_STORE },
    );
  }
  // With remote storage, files live in the bucket, not on local disk.
  if (!s3Enabled() && !audioFileExists(kind, key)) {
    return NextResponse.json(
      { error: "This audio file does not exist." },
      { status: 404, headers: NO_STORE },
    );
  }
  const expiresAt = Math.floor(Date.now() / 1000) + audioUrlTtlSeconds();
  return NextResponse.json(
    { url: signAudioUrl(kind, key, expiresAt), expiresAt },
    { headers: NO_STORE },
  );
}
