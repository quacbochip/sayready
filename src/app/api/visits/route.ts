import { NextResponse } from "next/server";

import { recordSiteVisit } from "@/lib/stats/store";

const NO_STORE = { "Cache-Control": "no-store" };

/** POST /api/visits saves one site visit for a new browser session. */
export async function POST(): Promise<NextResponse> {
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
