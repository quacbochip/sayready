import { audioExtensionForMimeType } from "./audio";
import { turnstileHeaders } from "./turnstile/client";

const MIN_BLOB_BYTES = 1000;
const REQUEST_TIMEOUT_MS = 45_000;

/** Server transcription result used by the recorder hook. */
export type ServerTranscriptionOutcome =
  | { status: "ok"; transcript: string; confidence: number | null }
  | { status: "bot_check_failed" }
  | { status: "failed" };

/**
 * Sends a recorded answer to the app's transcription endpoint.
 * Reports a failed bot check apart from other failures, so the review step
 * can tell the user to reload and try again.
 */
export async function transcribeWithServer(
  blob: Blob,
  mimeType: string,
  durationSec: number,
): Promise<ServerTranscriptionOutcome> {
  if (blob.size <= MIN_BLOB_BYTES) return { status: "failed" };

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
    if (response.status === 403) {
      const data = (await response.json().catch(() => null)) as {
        code?: unknown;
      } | null;
      if (data?.code === "bot_check_failed") {
        return { status: "bot_check_failed" };
      }
      return { status: "failed" };
    }
    if (!response.ok) return { status: "failed" };

    const data = (await response.json()) as {
      transcript?: unknown;
      confidence?: unknown;
    };
    if (typeof data.transcript !== "string" || !data.transcript.trim()) {
      return { status: "failed" };
    }
    const confidence =
      typeof data.confidence === "number" && Number.isFinite(data.confidence)
        ? data.confidence
        : null;
    return { status: "ok", transcript: data.transcript.trim(), confidence };
  } catch {
    // Fall back to the browser transcript.
    return { status: "failed" };
  } finally {
    window.clearTimeout(timeout);
  }
}
