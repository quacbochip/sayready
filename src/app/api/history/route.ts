import { NextResponse } from "next/server";

import { listClientAttempts } from "@/lib/attempts/store";
import { isClientId } from "@/lib/client-id";
import { hasDatabase } from "@/lib/db";

const NO_STORE = { "Cache-Control": "no-store" };
const HISTORY_LIMIT = 30;

/**
 * GET /api/history returns score summaries for tests saved from this browser.
 * The browser sends its random id in the x-saythi-client header.
 * It returns scores only: no questions, answers or report text.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const clientId = request.headers.get("x-saythi-client")?.trim().toLowerCase() ?? "";
  if (!isClientId(clientId)) {
    return NextResponse.json(
      { error: "client_id_required", attempts: [], available: false },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!hasDatabase()) {
    return NextResponse.json(
      { attempts: [], available: false },
      { headers: NO_STORE },
    );
  }
  try {
    const attempts = await listClientAttempts(clientId, HISTORY_LIMIT);
    return NextResponse.json(
      { attempts, available: true },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error(
      "Could not load score history.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { attempts: [], available: false },
      { headers: NO_STORE },
    );
  }
}
