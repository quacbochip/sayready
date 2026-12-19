import { NextResponse } from "next/server";

import { listTests } from "@/lib/tests/store";
import type { PublicTest } from "@/lib/tests/schema";

/** Handles GET /api/tests and returns the active tests for the public test page. */
export async function GET(): Promise<NextResponse> {
  try {
    const tests = await listTests();
    const publicTests: PublicTest[] = tests
      .filter((test) => test.active)
      .map((test) => ({
        id: test.id,
        title: test.title,
        summary: test.summary,
        subject: test.subject,
        updatedAt: test.updatedAt,
        questions: test.questions,
      }));
    return NextResponse.json(
      { tests: publicTests },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Could not load tests.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not load the tests. Please try again." },
      { status: 500 },
    );
  }
}
