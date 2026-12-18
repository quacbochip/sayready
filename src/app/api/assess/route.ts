import { NextResponse } from "next/server";

import { generateAssessmentReport } from "@/lib/assessment/service";
import { parseAssessmentRequest } from "@/lib/assessment/validation";

/** Handles POST /api/assess and returns a practice or AI speaking report. */
export async function POST(request: Request): Promise<NextResponse> {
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
  );
  return NextResponse.json({ report });
}
