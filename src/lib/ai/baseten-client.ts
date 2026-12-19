import "server-only";

import { SYSTEM_PROMPT } from "./assessment-prompt";
import { isRecord } from "./guards";

const DEFAULT_BASE_URL = "https://inference.baseten.co/v1";
const DEFAULT_MODEL = "deepseek-ai/DeepSeek-V4.1-Flash-1017";
// The model reasons by default. A long reasoning pass pushed scoring past the
// old 70s timeout, so keep reasoning short and cap its token budget.
const REASONING_EFFORT = "none";
const MAX_OUTPUT_TOKENS = 2500;
const REQUEST_TIMEOUT_MS = 120_000;

interface StatusError extends Error {
  status?: number;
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

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: payload },
      ],
      temperature: 0.2,
      max_tokens: MAX_OUTPUT_TOKENS,
      reasoning_effort: REASONING_EFFORT,
      response_format: format,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const rawBody = await response.text();
  if (!response.ok) {
    const error: StatusError = new Error(
      `Baseten request failed with status ${response.status}.`,
    );
    error.status = response.status;
    if (process.env.NODE_ENV !== "production") {
      console.error("Baseten error body:", rawBody.slice(0, 500));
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

/** Temporary diagnostics: compares a plain request with the schema request. */
export async function diagnoseBaseten(): Promise<string> {
  const apiKey = process.env.BASETEN_API_KEY?.trim();
  const model = process.env.BASETEN_MODEL_ID?.trim() || DEFAULT_MODEL;
  const url = `${resolveBaseUrl()}/chat/completions`;
  if (!apiKey) return "diagnose: no API key";
  const prompt = "Give three short tips for IELTS speaking as JSON.";

  async function attempt(name: string, body: Record<string, unknown>) {
    const started = Date.now();
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          ...body,
        }),
        signal: AbortSignal.timeout(25_000),
      });
      const text = await response.text();
      let usage = "";
      try {
        const parsed = JSON.parse(text) as {
          usage?: { completion_tokens?: number; reasoning_tokens?: number };
          choices?: { finish_reason?: string }[];
        };
        usage = ` ct=${parsed.usage?.completion_tokens ?? "?"} finish=${parsed.choices?.[0]?.finish_reason ?? "?"}`;
      } catch {
        usage = ` body=${text.slice(0, 80)}`;
      }
      return `${name}: status=${response.status} ms=${Date.now() - started} len=${text.length}${usage}`;
    } catch (error) {
      const detail = error instanceof Error ? error.name : "unknown";
      return `${name}: error=${detail} ms=${Date.now() - started}`;
    }
  }

  const plain = await attempt("plain", { max_tokens: 200 });
  const schema = await attempt("schema", {
    max_tokens: 200,
    temperature: 0.2,
    reasoning_effort: REASONING_EFFORT,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "tips",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["tips"],
          properties: {
            tips: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  });
  return `url=${url} model=${model} | ${plain} | ${schema}`;
}
