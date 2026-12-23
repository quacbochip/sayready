import "server-only";

import { SYSTEM_PROMPT } from "./assessment-prompt";
import { isRecord } from "./guards";

/**
 * AI scoring providers, tried in this order: Groq (free tier), then
 * Google Gemini (free tier), then Baseten (paid fallback).
 * All three speak the OpenAI chat-completions API, so one request shape
 * works for each.
 */
export type ProviderId = "groq" | "gemini" | "baseten";

/** Which provider answered, and whether any fallback was used. */
export interface AssessmentMeta {
  provider: ProviderId;
  model: string;
  /** True when the schema request was retried in JSON object mode. */
  schemaFallback: boolean;
  /** True when an earlier provider in the chain failed. */
  providerFallback: boolean;
}

export interface AssessmentResponse {
  raw: unknown;
  meta: AssessmentMeta;
}

interface ProviderConfig {
  id: ProviderId;
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
  maxAttempts: number;
  /** Omit the reasoning_effort field when null. */
  reasoningEffort: string | null;
  /** Retry HTTP 429; on free tiers a 429 is often the daily cap. */
  retryOnRateLimit: boolean;
  maxOutputTokens: number;
}

const DEFAULT_BASETEN_BASE_URL = "https://inference.baseten.co/v1";
const DEFAULT_BASETEN_MODEL = "deepseek-ai/DeepSeek-V4.1-Flash-1017";
const DEFAULT_GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const DEFAULT_GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai";
// Google moves the "-latest" alias to the current stable Flash-Lite model.
const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";

// The Baseten model reasons by default. A long reasoning pass pushed scoring
// past the old 70s timeout, so keep reasoning short and cap its token budget.
const BASETEN_REASONING_EFFORT = "none";
const DEFAULT_MAX_OUTPUT_TOKENS = 2500;
const FAST_MAX_OUTPUT_TOKENS = 4096;
// Baseten parks synchronous requests when capacity is busy. A request can
// answer in about 90s or wait several minutes, so wait once for a long time
// instead of aborting and sending the work back to the end of the queue.
const DEFAULT_BASETEN_TIMEOUT_MS = 540_000;
const DEFAULT_GROQ_TIMEOUT_MS = 90_000;
const DEFAULT_GEMINI_TIMEOUT_MS = 120_000;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 5_000;
const RETRY_MAX_DELAY_MS = 120_000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504, 529]);

function envNumber(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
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

function normalizeBaseUrl(raw: string, fallback: string): string {
  const trimmed = (raw.trim() || fallback).replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) {
    return trimmed.slice(0, -"/chat/completions".length);
  }
  // Keep versioned roots such as /v1, /v1beta and /v1beta/openai as they are.
  return /\/v\d+[a-z]*(?:\/openai)?$/.test(trimmed) ? trimmed : `${trimmed}/v1`;
}

function optionalEnv(name: string): string | null {
  const value = process.env[name];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

/**
 * Builds the configured provider chain.
 * GROK_API_KEY is accepted as a spelling of GROQ_API_KEY so a common typo
 * in the hosting dashboard does not break the Groq step.
 */
function providerChain(): ProviderConfig[] {
  const providers: ProviderConfig[] = [];

  const groqKey = optionalEnv("GROQ_API_KEY") ?? optionalEnv("GROK_API_KEY");
  if (groqKey) {
    providers.push({
      id: "groq",
      apiKey: groqKey,
      baseUrl: normalizeBaseUrl(
        process.env.GROQ_API_URL ?? "",
        DEFAULT_GROQ_BASE_URL,
      ),
      model: optionalEnv("GROQ_MODEL_ID") ?? DEFAULT_GROQ_MODEL,
      timeoutMs: envNumber("GROQ_TIMEOUT_MS", DEFAULT_GROQ_TIMEOUT_MS),
      maxAttempts: 2,
      reasoningEffort: optionalEnv("GROQ_REASONING_EFFORT") ?? "low",
      retryOnRateLimit: false,
      maxOutputTokens: FAST_MAX_OUTPUT_TOKENS,
    });
  }

  const geminiKey = optionalEnv("GEMINI_API_KEY");
  if (geminiKey) {
    providers.push({
      id: "gemini",
      apiKey: geminiKey,
      baseUrl: normalizeBaseUrl(
        process.env.GEMINI_API_URL ?? "",
        DEFAULT_GEMINI_BASE_URL,
      ),
      model: optionalEnv("GEMINI_MODEL_ID") ?? DEFAULT_GEMINI_MODEL,
      timeoutMs: envNumber("GEMINI_TIMEOUT_MS", DEFAULT_GEMINI_TIMEOUT_MS),
      maxAttempts: 2,
      reasoningEffort: optionalEnv("GEMINI_REASONING_EFFORT"),
      retryOnRateLimit: false,
      maxOutputTokens: FAST_MAX_OUTPUT_TOKENS,
    });
  }

  const basetenKey = optionalEnv("BASETEN_API_KEY");
  if (basetenKey) {
    providers.push({
      id: "baseten",
      apiKey: basetenKey,
      baseUrl: normalizeBaseUrl(
        process.env.BASETEN_API_URL ?? "",
        DEFAULT_BASETEN_BASE_URL,
      ),
      model: optionalEnv("BASETEN_MODEL_ID") ?? DEFAULT_BASETEN_MODEL,
      timeoutMs: envNumber("AI_REQUEST_TIMEOUT_MS", DEFAULT_BASETEN_TIMEOUT_MS),
      maxAttempts: MAX_ATTEMPTS,
      reasoningEffort: BASETEN_REASONING_EFFORT,
      retryOnRateLimit: true,
      maxOutputTokens: DEFAULT_MAX_OUTPUT_TOKENS,
    });
  }

  return providers;
}

/** Returns true when at least one scoring provider has an API key. */
export function isAiScoringConfigured(): boolean {
  return providerChain().length > 0;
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
 * Sends one chat-completions request to one provider and returns the parsed
 * JSON object. Throws an error with a `status` property when the request
 * fails.
 */
async function requestFromProvider(
  provider: ProviderConfig,
  payload: string,
  format: Record<string, unknown>,
  systemPrompt: string,
): Promise<unknown> {
  const url = `${provider.baseUrl}/chat/completions`;

  const body: Record<string, unknown> = {
    model: provider.model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: payload },
    ],
    temperature: 0.2,
    max_tokens: provider.maxOutputTokens,
    response_format: format,
  };
  if (provider.reasoningEffort) {
    body.reasoning_effort = provider.reasoningEffort;
  }
  const requestBody = JSON.stringify(body);

  for (let attempt = 0; attempt < provider.maxAttempts; attempt += 1) {
    const hasMoreAttempts = attempt < provider.maxAttempts - 1;
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${provider.apiKey}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
        signal: AbortSignal.timeout(provider.timeoutMs),
      });
    } catch (error) {
      // A timeout means the provider is still holding the request. Sending it
      // again would restart its wait, so move on to the next provider.
      if (isTimeoutError(error)) throw error;
      if (hasMoreAttempts) {
        const delay = retryDelayMs(null, attempt);
        console.warn(
          `${provider.id} request did not connect; retrying in ${delay}ms (attempt ${attempt + 1}/${provider.maxAttempts}).`,
        );
        await sleep(delay);
        continue;
      }
      throw error;
    }

    const rawBody = await response.text();
    if (!response.ok) {
      const error: StatusError = new Error(
        `${provider.id} request failed with status ${response.status}.`,
      );
      error.status = response.status;
      if (process.env.NODE_ENV !== "production") {
        console.error(
          `${provider.id} error body:`,
          rawBody.slice(0, 500),
        );
      }
      const retryable =
        RETRYABLE_STATUS.has(response.status) &&
        (response.status !== 429 || provider.retryOnRateLimit);
      if (retryable && hasMoreAttempts) {
        const delay = retryDelayMs(response, attempt);
        console.warn(
          `${provider.id} returned ${response.status}; retrying in ${delay}ms (attempt ${attempt + 1}/${provider.maxAttempts}).`,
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
      throw new Error(`${provider.id} returned invalid JSON.`);
    }
    const choices =
      isRecord(data) && Array.isArray(data.choices) ? data.choices : [];
    const first = choices[0];
    const message = isRecord(first) ? first.message : undefined;
    const content = messageText(message);
    if (!content.trim()) {
      throw new Error(`${provider.id} returned an empty assessment.`);
    }
    return extractJson(content);
  }

  throw new Error(`${provider.id} request failed after retries.`);
}

/**
 * Tries the configured providers in order: Groq, then Gemini, then Baseten.
 * For each provider, a schema rejection (400 or 422) is retried once with
 * JSON object mode. Any other failure moves to the next provider.
 * Returns the parsed reply with the provider and fallback details.
 */
export async function requestAssessmentWithMeta(
  payload: string,
  format: Record<string, unknown>,
  systemPrompt: string = SYSTEM_PROMPT,
): Promise<AssessmentResponse> {
  const providers = providerChain();
  if (providers.length === 0) {
    throw new Error("No AI scoring API key is configured.");
  }

  let lastError: unknown = null;
  for (let index = 0; index < providers.length; index += 1) {
    const provider = providers[index];
    const providerFallback = index > 0;
    try {
      let raw: unknown;
      let schemaFallback = false;
      try {
        raw = await requestFromProvider(provider, payload, format, systemPrompt);
      } catch (error) {
        const status = (error as StatusError | null)?.status;
        if (status !== 400 && status !== 422) throw error;
        raw = await requestFromProvider(
          provider,
          payload,
          { type: "json_object" },
          systemPrompt,
        );
        schemaFallback = true;
      }
      return {
        raw,
        meta: {
          provider: provider.id,
          model: provider.model,
          schemaFallback,
          providerFallback,
        },
      };
    } catch (error) {
      lastError = error;
      const status = (error as StatusError | null)?.status;
      const reason =
        typeof status === "number"
          ? `status ${status}`
          : error instanceof Error
            ? error.name
            : "UnknownError";
      console.warn(`AI provider ${provider.id} failed (${reason}); trying next provider.`);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All AI scoring providers failed.");
}

/** Same as requestAssessmentWithMeta, without the provider details. */
export async function requestAssessment(
  payload: string,
  format: Record<string, unknown>,
  systemPrompt: string = SYSTEM_PROMPT,
): Promise<unknown> {
  const response = await requestAssessmentWithMeta(payload, format, systemPrompt);
  return response.raw;
}
