import "server-only";

import {
  clientIdentifier,
  consumeLimit,
  dailyTranscribeLimit,
} from "@/lib/rate-limit";

import {
  DeepgramHttpError,
  transcribeWithDeepgram,
  type TranscriptionOutput,
} from "./deepgram";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

/** Error payload returned by the transcription endpoint. */
export interface TranscriptionErrorBody {
  error: string;
  code: string;
}

/** Result of handling a transcription request. */
export type TranscriptionResult =
  | { ok: true; value: TranscriptionOutput }
  | { ok: false; status: number; body: TranscriptionErrorBody };

function failure(
  status: number,
  error: string,
  code: string,
): TranscriptionResult {
  return { ok: false, status, body: { error, code } };
}

/**
 * Validates a transcription request and sends its audio file to Deepgram.
 * Checks for the API key before reading form data.
 */
export async function transcribeRecording(
  request: Request,
): Promise<TranscriptionResult> {
  const limit = dailyTranscribeLimit();
  const usage = await consumeLimit(
    "transcribe-daily",
    clientIdentifier(request),
    limit,
  );
  if (!usage.allowed) {
    return failure(
      429,
      "You have reached today's transcription limit. Please try again tomorrow.",
      "RATE_LIMITED",
    );
  }

  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();
  if (!apiKey) {
    return failure(
      503,
      "Speech-to-text is not configured on this server.",
      "NO_TRANSCRIPTION_KEY",
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return failure(400, "Send the recording as form data.", "BAD_REQUEST");
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return failure(400, "No audio file was received.", "NO_FILE");
  }
  if (file.size === 0) {
    return failure(400, "The recording is empty.", "EMPTY_FILE");
  }
  if (file.size > MAX_FILE_BYTES) {
    return failure(
      413,
      "The recording is too large. Keep answers under two minutes.",
      "FILE_TOO_LARGE",
    );
  }

  try {
    const audio = await file.arrayBuffer();
    const contentType = file.type || "audio/webm";
    const value = await transcribeWithDeepgram(apiKey, audio, contentType);
    return { ok: true, value };
  } catch (error) {
    if (error instanceof DeepgramHttpError) {
      return failure(
        502,
        "The transcription service could not process this recording.",
        "TRANSCRIPTION_FAILED",
      );
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error("Deepgram transcription error:", name);
    return failure(
      502,
      "Transcription timed out or could not be reached.",
      "TRANSCRIPTION_FAILED",
    );
  }
}
