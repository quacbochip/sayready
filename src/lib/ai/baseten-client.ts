import "server-only";

import { SYSTEM_PROMPT } from "./assessment-prompt";
import { isRecord } from "./guards";

const DEFAULT_BASE_URL = "https://inference.baseten.co/v1";
const DEFAULT_MODEL = "deepseek-ai/DeepSeek-V4.1-Flash-1017";
// The model reasons by default. A long reasoning pass pushed scoring past the
// old 70s timeout, so keep reasoning short and cap its token budget.
const REASONING_EFFORT = "none";
const MAX_OUTPUT_TOKENS = 2500;
// Baseten parks synchronous requests when capacity is busy. A request can
// answer in about 90s or wait several minutes, so wait once for a long time
// instead of aborting and sending the work back to the end of the queue.
const DEFAULT_REQUEST_TIMEOUT_MS = 540_000;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 5_000;
const RETRY_MAX_DELAY_MS = 120_000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504, 529]);

function requestTimeoutMs(): number {
  const parsed = Number(process.env.AI_REQUEST_TIMEOUT_MS);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.floor(parsed)
    : DEFAULT_REQUEST_TIMEOUT_MS;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface StatusError extends Error {
  status?: number;
}

/** True when a fetch failure came from our own timeout abort. */
function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

function retryDelayMs(response: Response | null, attempt: number): number {
  const header = response?.headers.get("retry-after")?.trim();
  if (header) {
    const seconds = Number(header);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1000, RETRY_MAX_DELAY_MS);
    }
    const date = Date.parse(header);
    if (Number.isFinite(date)) {
      return Math.min(Math.max(0, date - Date.now()), RETRY_MAX_DELAY_MS);
    }
  }
  return Math.min(RETRY_BASE_DELAY_MS * 2 ** attempt, RETRY_MAX_DELAY_MS);
}

/** Returns true when a Baseten API key is configured. */
export function isAiScoringConfigured(): boolean {
  return Boolean(process.env.BASETEN_API_KEY?.trim());
}

function resolveBaseUrl(): string {
  const raw = (process.env.BASETEN_API_URL || DEFAULT_BASE_URL).trim();
  const trimmed = raw.replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) {
    return trimmed.slice(0, -"/chat/completions".length);
  }
  return trimmed.endsWith("/v1") ? trimmed : `${trimmed}/v1`;
}

function extractJson(text: string): unknown {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("AI response did not contain a JSON object.");
  }
  cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  return JSON.parse(cleaned) as unknown;
}

function messageText(message: unknown): string {
  if (!isRecord(message)) return "";
  const content = message.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (isRecord(part) && typeof part.text === "string") return part.text;
        return "";
      })
      .join("");
  }
  return "";
}

/**
 * Sends one chat-completions request to Baseten and parses the JSON assessment.
 * Throws an error with a `status` property when the upstream request fails.
 */
export async function requestAssessment(
  payload: string,
  format: Record<string, unknown>,
  systemPrompt: string = SYSTEM_PROMPT,
): Promise<unknown> {
  const apiKey = process.env.BASETEN_API_KEY?.trim();
  if (!apiKey) throw new Error("BASETEN_API_KEY is missing.");
  const model = process.env.BASETEN_MODEL_ID?.trim() || DEFAULT_MODEL;
  const url = `${resolveBaseUrl()}/chat/completions`;

  const requestBody = JSON.stringify({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: payload },
    ],
    temperature: 0.2,
    max_tokens: MAX_OUTPUT_TOKENS,
    reasoning_effort: REASONING_EFFORT,
    response_format: format,
  });
  const timeoutMs = requestTimeoutMs();

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      // A timeout means Baseten is still holding the request. Sending it
      // again would restart its wait, so let it fail instead of retrying.
      if (isTimeoutError(error)) throw error;
      if (attempt < MAX_ATTEMPTS - 1) {
        const delay = retryDelayMs(null, attempt);
        console.warn(
          `Baseten request did not connect; retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_ATTEMPTS}).`,
        );
        await sleep(delay);
        continue;
      }
      throw error;
    }

    const rawBody = await response.text();
    if (!response.ok) {
      const error: StatusError = new Error(
        `Baseten request failed with status ${response.status}.`,
      );
      error.status = response.status;
      if (process.env.NODE_ENV !== "production") {
        console.error("Baseten error body:", rawBody.slice(0, 500));
      }
      if (
        RETRYABLE_STATUS.has(response.status) &&
        attempt < MAX_ATTEMPTS - 1
      ) {
        const delay = retryDelayMs(response, attempt);
        console.warn(
          `Baseten returned ${response.status}; retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_ATTEMPTS}).`,
        );
        await sleep(delay);
        continue;
      }
      throw error;
    }

    let data: unknown;
    try {
      data = JSON.parse(rawBody) as unknown;
    } catch {
      throw new Error("Baseten returned invalid JSON.");
    }
    const choices =
      isRecord(data) && Array.isArray(data.choices) ? data.choices : [];
    const first = choices[0];
    const message = isRecord(first) ? first.message : undefined;
    const content = messageText(message);
    if (!content.trim()) {
      throw new Error("Baseten returned an empty assessment.");
    }
    return extractJson(content);
  }

  throw new Error("Baseten request failed after retries.");
}
