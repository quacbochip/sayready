import { NextResponse } from "next/server";

import {
  generateAssessmentReport,
  getLastAiError,
} from "@/lib/assessment/service";
import { parseAssessmentRequest } from "@/lib/assessment/validation";
import {
  clientIdentifier,
  consumeLimit,
  dailyAssessLimit,
} from "@/lib/rate-limit";

/** Handles POST /api/assess and returns a practice or AI speaking report. */
export async function POST(request: Request): Promise<NextResponse> {
  const limit = dailyAssessLimit();
  const usage = await consumeLimit(
    "assess-daily",
    clientIdentifier(request),
    limit,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error: `You have reached today's limit of ${limit} scored tests. Please try again tomorrow.`,
      },
      { status: 429 },
    );
  }

  const parsed = await parseAssessmentRequest(request);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status },
    );
  }

  const report = await generateAssessmentReport(
    parsed.value.mode,
    parsed.value.answers,
    {
      testId: parsed.value.testId,
      testTitle: parsed.value.testTitle,
      questions: parsed.value.questions,
      lang: parsed.value.lang,
    },
  );
  const response = NextResponse.json({ report });
  const aiError = getLastAiError();
  if (aiError) {
    response.headers.set("X-SayThi-AI-Debug", aiError.slice(0, 800));
  }
  return response;
}
