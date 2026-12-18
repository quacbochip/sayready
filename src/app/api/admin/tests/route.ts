import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { parseTestPayload } from "@/lib/tests/schema";
import { listTests, saveTest, TestStoreError } from "@/lib/tests/store";

/** Handles GET /api/admin/tests and returns every test for the admin area. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  try {
    const tests = await listTests();
    return NextResponse.json(
      { tests },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Admin could not load tests.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not load the tests. Please try again." },
      { status: 500 },
    );
  }
}

/** Handles POST /api/admin/tests and creates a new test. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid test." }, { status: 400 });
  }

  const parsed = parseTestPayload(body);
  if (!parsed.ok || !parsed.test) {
    return NextResponse.json(
      { error: parsed.error ?? "Send a valid test." },
      { status: 400 },
    );
  }

  try {
    await saveTest(parsed.test);
    return NextResponse.json({ test: parsed.test }, { status: 201 });
  } catch (error) {
    if (error instanceof TestStoreError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error(
      "Admin could not create a test.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not save the test. Please try again." },
      { status: 500 },
    );
  }
}
