import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { parseTestPayload, type PracticeTest } from "@/lib/tests/schema";
import { saveTest, TestStoreError } from "@/lib/tests/store";

const MAX_IMPORT = 200;

interface ImportFailure {
  index: number;
  error: string;
}

/** Handles POST /api/admin/tests/import and adds many tests from a JSON list. */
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
    return NextResponse.json(
      { error: "Send a valid JSON list of tests." },
      { status: 400 },
    );
  }

  const rawTests =
    Array.isArray(body)
      ? body
      : typeof body === "object" &&
          body !== null &&
          Array.isArray((body as { tests?: unknown }).tests)
        ? (body as { tests: unknown[] }).tests
        : null;

  if (!rawTests) {
    return NextResponse.json(
      { error: "Send a JSON array of tests." },
      { status: 400 },
    );
  }
  if (rawTests.length === 0) {
    return NextResponse.json(
      { error: "The import list is empty." },
      { status: 400 },
    );
  }
  if (rawTests.length > MAX_IMPORT) {
    return NextResponse.json(
      { error: `Import up to ${MAX_IMPORT} tests at a time.` },
      { status: 400 },
    );
  }

  const failures: ImportFailure[] = [];
  const imported: PracticeTest[] = [];

  try {
    for (let index = 0; index < rawTests.length; index += 1) {
      const parsed = parseTestPayload(rawTests[index]);
      if (!parsed.ok || !parsed.test) {
        failures.push({
          index,
          error: parsed.error ?? "This test is not valid.",
        });
        continue;
      }
      await saveTest(parsed.test);
      imported.push(parsed.test);
    }
  } catch (error) {
    if (error instanceof TestStoreError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error(
      "Admin could not import tests.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not save the imported tests. Please try again." },
      { status: 500 },
    );
  }

  if (imported.length === 0) {
    return NextResponse.json(
      {
        error: `No tests were added. Test ${failures[0]?.index + 1}: ${
          failures[0]?.error ?? "not valid."
        }`,
        failures,
      },
      { status: 400 },
    );
  }

  return NextResponse.json({ imported: imported.length, failures });
}
