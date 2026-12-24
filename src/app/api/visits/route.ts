import { NextResponse } from "next/server";

import { clientIdentifier, consumeLimit, hourlyVisitLimit } from "@/lib/rate-limit";
import { recordSiteVisit } from "@/lib/stats/store";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/visits saves one site visit for a new browser session.
 * Each client can save only a few visits per hour.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const usage = await consumeLimit(
    "visits-hourly",
    clientIdentifier(request),
    hourlyVisitLimit(),
  );
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error: "Too many visit requests. Please try again later.",
        code: "rate_limited",
      },
      { status: 429, headers: NO_STORE },
    );
  }
  try {
    await recordSiteVisit();
    return new NextResponse(null, { status: 204, headers: NO_STORE });
  } catch (error) {
    console.error(
      "Could not save a site visit.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { ok: false },
      { status: 500, headers: NO_STORE },
    );
  }
}
