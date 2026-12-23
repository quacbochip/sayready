import { connection, NextResponse } from "next/server";

import { countCompletedAttempts } from "@/lib/attempts/store";
import { getSiteVisits } from "@/lib/stats/store";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/stats returns aggregate site counts: completed scored tests and
 * total site visits. It returns no personal data.
 */
export async function GET(): Promise<NextResponse> {
  await connection();
  try {
    const [completedTests, siteVisits] = await Promise.all([
      countCompletedAttempts(),
      getSiteVisits(),
    ]);
    return NextResponse.json(
      { completedTests, siteVisits },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error(
      "Could not load site stats.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { completedTests: null, siteVisits: null },
      { status: 500, headers: NO_STORE },
    );
  }
}
