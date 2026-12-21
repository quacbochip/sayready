import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { listAttempts } from "@/lib/attempts/store";

/**
 * GET /api/admin/attempts?limit=50
 * Returns recent submitted tests (questions, text answers and report) for
 * admin review. Audio is never stored.
 */
export async function GET(request: Request): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  const raw = new URL(request.url).searchParams.get("limit");
  const parsed = Number(raw);
  const limit = Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
  try {
    const attempts = await listAttempts(limit);
    return NextResponse.json(
      { attempts },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Admin could not load saved tests.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not load the saved tests. Please try again." },
      { status: 500 },
    );
  }
}
