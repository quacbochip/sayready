import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { getAssessmentQueueStats } from "@/lib/assessment/queue";
import { getScoringHealth } from "@/lib/assessment/scoring-health";

/**
 * GET /api/admin/scoring-health
 * Returns scoring counts, failure rate, p50/p95 scoring time, alert state
 * and queue size since the server started. Admin only. No answers or audio.
 */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  return NextResponse.json(
    { ...getScoringHealth(), queue: getAssessmentQueueStats() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
