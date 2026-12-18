import "server-only";

const DEEPGRAM_URL = "https://api.deepgram.com/v1/listen";
const PRIMARY_QUERY =
  "model=nova-3&smart_format=true&punctuate=true&filler_words=true&language=en&mip_opt_out=true";
const FALLBACK_QUERY =
  "model=nova-3&smart_format=true&punctuate=true&language=en&mip_opt_out=true";
const REQUEST_TIMEOUT_MS = 50_000;

interface DeepgramAlternative {
  transcript?: string;
  confidence?: number;
  words?: { confidence?: number }[];
}

/** Normalized transcription output returned by the Deepgram API. */
export interface TranscriptionOutput {
  transcript: string;
  confidence: number | null;
  durationSec: number | null;
}

/** Raised when Deepgram returns a non-successful response after retry. */
export class DeepgramHttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Deepgram request failed with status ${status}.`);
    this.name = "DeepgramHttpError";
    this.status = status;
  }
}

function extractResult(data: unknown): TranscriptionOutput {
  const root = data as {
    metadata?: { duration?: number };
    results?: {
      channels?: { alternatives?: DeepgramAlternative[] }[];
    };
  };
  const alternative = root?.results?.channels?.[0]?.alternatives?.[0];
  const transcript = (alternative?.transcript ?? "").trim();
  const words = Array.isArray(alternative?.words) ? alternative.words : [];
  const confidences = words
    .map((word) => word.confidence)
    .filter(
      (value): value is number =>
        typeof value === "number" && Number.isFinite(value),
    );
  let confidence: number | null = null;
  if (confidences.length > 0) {
    confidence =
      confidences.reduce((total, value) => total + value, 0) /
      confidences.length;
  } else if (
    typeof alternative?.confidence === "number" &&
    Number.isFinite(alternative.confidence)
  ) {
    confidence = alternative.confidence;
  }
  if (confidence !== null) {
    confidence = Math.round(confidence * 10000) / 10000;
  }
  const duration =
    typeof root?.metadata?.duration === "number" &&
    Number.isFinite(root.metadata.duration)
      ? root.metadata.duration
      : null;
  return { transcript, confidence, durationSec: duration };
}

function callDeepgram(
  apiKey: string,
  audio: ArrayBuffer,
  contentType: string,
  query: string,
): Promise<Response> {
  return fetch(`${DEEPGRAM_URL}?${query}`, {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": contentType,
    },
    body: audio,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

/**
 * Sends recorded audio to Deepgram and returns the normalized transcript.
 * Retries once without filler words when Deepgram rejects the first query.
 */
export async function transcribeWithDeepgram(
  apiKey: string,
  audio: ArrayBuffer,
  contentType: string,
): Promise<TranscriptionOutput> {
  let response = await callDeepgram(apiKey, audio, contentType, PRIMARY_QUERY);
  if (response.status === 400) {
    // Older accounts or models may reject filler_words; retry without it.
    response = await callDeepgram(apiKey, audio, contentType, FALLBACK_QUERY);
  }

  if (!response.ok) {
    const upstreamText = await response.text().catch(() => "");
    console.error(
      `Deepgram transcription failed (${response.status}):`,
      upstreamText.slice(0, 300),
    );
    throw new DeepgramHttpError(response.status);
  }

  const data = (await response.json()) as unknown;
  return extractResult(data);
}
