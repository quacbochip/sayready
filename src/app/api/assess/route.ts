import { NextResponse } from "next/server";

import {
  enqueueAssessment,
  getAssessmentJob,
} from "@/lib/assessment/queue";
import { parseAssessmentRequest } from "@/lib/assessment/validation";
import {
  clientIdentifier,
  consumeLimit,
  dailyAssessLimit,
  hourlyAssessLimit,
} from "@/lib/rate-limit";
import { isClientId } from "@/lib/client-id";
import { verifyTurnstile } from "@/lib/turnstile/server";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/assess queues one test for scoring and returns a job id.
 * GET /api/assess?jobId=... returns the job state and the report when ready.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const bot = await verifyTurnstile(request);
  if (!bot.ok) {
    return NextResponse.json(
      { error: "Bot check failed. Please reload the page and try again.", code: "bot_check_failed" },
      { status: 403, headers: NO_STORE },
    );
  }

  const client = clientIdentifier(request);
  const hourlyLimit = hourlyAssessLimit();
  const hourlyUsage = await consumeLimit("assess-hourly", client, hourlyLimit);
  if (!hourlyUsage.allowed) {
    return NextResponse.json(
      {
        error: `You have reached the limit of ${hourlyLimit} scored tests per hour. Please try again later.`,
        code: "hourly_limit",
        limit: hourlyLimit,
      },
      { status: 429, headers: NO_STORE },
    );
  }
  const dailyLimit = dailyAssessLimit();
  const dailyUsage = await consumeLimit("assess-daily", client, dailyLimit);
  if (!dailyUsage.allowed) {
    return NextResponse.json(
      {
        error: `You have reached today's limit of ${dailyLimit} scored tests. Please try again tomorrow.`,
        code: "daily_limit",
        limit: dailyLimit,
      },
      { status: 429, headers: NO_STORE },
    );
  }

  const parsed = await parseAssessmentRequest(request);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: NO_STORE },
    );
  }

  const rawClientId = request.headers.get("x-saythi-client")?.trim().toLowerCase() ?? "";
  const clientId = isClientId(rawClientId) ? rawClientId : null;
  const job = enqueueAssessment(parsed.value, clientId);
  if (!job) {
    return NextResponse.json(
      { error: "queue_full" },
      { status: 503, headers: NO_STORE },
    );
  }
  return NextResponse.json(
    { jobId: job.jobId, status: "queued" },
    { status: 202, headers: NO_STORE },
  );
}

export async function GET(request: Request): Promise<NextResponse> {
  const jobId = new URL(request.url).searchParams.get("jobId")?.trim();
  if (!jobId) {
    return NextResponse.json(
      { error: "job_not_found" },
      { status: 400, headers: NO_STORE },
    );
  }
  const job = getAssessmentJob(jobId);
  if (!job) {
    return NextResponse.json(
      { error: "job_not_found" },
      { status: 404, headers: NO_STORE },
    );
  }
  return NextResponse.json(job, { headers: NO_STORE });
}
