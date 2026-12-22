import { NextResponse } from "next/server";

import { isAiScoringConfigured } from "@/lib/ai";
import { isRecord } from "@/lib/ai/guards";
import { captureServerError } from "@/lib/observability";
import {
  clientIdentifier,
  consumeLimit,
  dailySampleCallCap,
  dailySampleLimit,
  hourlySampleLimit,
} from "@/lib/rate-limit";
import {
  normalizeSampleInput,
  sampleQuestionKey,
} from "@/lib/sample-answers/key";
import {
  generateSampleAnswers,
  getCachedSampleAnswers,
} from "@/lib/sample-answers/service";
import { verifyTurnstile } from "@/lib/turnstile/server";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/sample-answers returns band 5 to 9 sample answers for one question.
 * Answers are cached per question, so each question is written by AI only once.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const bot = await verifyTurnstile(request);
  if (!bot.ok) {
    return NextResponse.json(
      {
        error: "Bot check failed. Please reload the page and try again.",
        code: "bot_check_failed",
      },
      { status: 403, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: NO_STORE },
    );
  }
  const input = isRecord(body) ? normalizeSampleInput(body) : null;
  if (!input) {
    return NextResponse.json(
      { error: "Send a valid question.", code: "question_invalid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const cached = await getCachedSampleAnswers(sampleQuestionKey(input));
  if (cached) {
    return NextResponse.json({ examples: cached }, { headers: NO_STORE });
  }

  if (!isAiScoringConfigured()) {
    return NextResponse.json(
      {
        error: "Sample answers are not available yet.",
        code: "samples_unavailable",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const client = clientIdentifier(request);
  const hourly = await consumeLimit(
    "sample-hourly",
    client,
    hourlySampleLimit(),
  );
  if (!hourly.allowed) {
    return NextResponse.json(
      {
        error: `You have reached the limit of ${hourly.limit} sample answer requests per hour. Please try again later.`,
        code: "hourly_limit",
        limit: hourly.limit,
      },
      { status: 429, headers: NO_STORE },
    );
  }
  const daily = await consumeLimit("sample-daily", client, dailySampleLimit());
  if (!daily.allowed) {
    return NextResponse.json(
      {
        error: `You have reached today's limit of ${daily.limit} sample answer requests. Please try again tomorrow.`,
        code: "daily_limit",
        limit: daily.limit,
      },
      { status: 429, headers: NO_STORE },
    );
  }
  const cap = await consumeLimit(
    "sample-ai-daily",
    "global",
    dailySampleCallCap(),
  );
  if (!cap.allowed) {
    return NextResponse.json(
      {
        error: "Sample answers are paused for today. Please try again tomorrow.",
        code: "sample_cap",
      },
      { status: 429, headers: NO_STORE },
    );
  }

  try {
    const examples = await generateSampleAnswers(input);
    return NextResponse.json({ examples }, { headers: NO_STORE });
  } catch (error) {
    console.error(
      "Sample answer generation failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    captureServerError(error, {
      route: "/api/sample-answers",
      part: input.part,
    });
    return NextResponse.json(
      {
        error: "We could not write sample answers just now. Please try again.",
        code: "sample_failed",
      },
      { status: 502, headers: NO_STORE },
    );
  }
}
