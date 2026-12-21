import { audioExtensionForMimeType } from "./audio";
import { turnstileHeaders } from "./turnstile/client";

const MIN_BLOB_BYTES = 1000;
const REQUEST_TIMEOUT_MS = 45_000;

/** Server transcription result used by the recorder hook. */
export interface ServerTranscription {
  transcript: string;
  confidence: number | null;
}

/**
 * Sends a recorded answer to the app's transcription endpoint.
 * Returns null for tiny blobs, failed requests, or empty transcripts.
 */
export async function transcribeWithServer(
  blob: Blob,
  mimeType: string,
  durationSec: number,
): Promise<ServerTranscription | null> {
  if (blob.size <= MIN_BLOB_BYTES) return null;

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  try {
    const form = new FormData();
    form.append(
      "file",
      blob,
      `answer.${audioExtensionForMimeType(mimeType)}`,
    );
    form.append("durationSec", String(durationSec));
    const headers = await turnstileHeaders("transcribe");
    const response = await fetch("/api/transcribe", {
      method: "POST",
      headers,
      body: form,
      signal: controller.signal,
    });
    if (!response.ok) return null;

    const data = (await response.json()) as {
      transcript?: unknown;
      confidence?: unknown;
    };
    if (typeof data.transcript !== "string" || !data.transcript.trim()) {
      return null;
    }
    const confidence =
      typeof data.confidence === "number" && Number.isFinite(data.confidence)
        ? data.confidence
        : null;
    return { transcript: data.transcript.trim(), confidence };
  } catch {
    // Fall back to the browser transcript.
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
