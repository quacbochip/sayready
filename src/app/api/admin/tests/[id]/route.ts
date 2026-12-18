import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { parseTestPayload } from "@/lib/tests/schema";
import {
  deleteTest,
  getTest,
  saveTest,
  TestStoreError,
} from "@/lib/tests/store";

interface RouteParams {
  params: Promise<{ id: string }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Handles PATCH /api/admin/tests/[id] and updates a test or its active flag. */
export async function PATCH(
  request: Request,
  { params }: RouteParams,
): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid test." }, { status: 400 });
  }
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Send a valid test." }, { status: 400 });
  }

  try {
    const existing = await getTest(id);
    if (!existing) {
      return NextResponse.json(
        { error: "This test does not exist." },
        { status: 404 },
      );
    }
    const parsed = parseTestPayload(
      { ...existing, ...body, id: existing.id },
      { existing, testId: existing.id },
    );
    if (!parsed.ok || !parsed.test) {
      return NextResponse.json(
        { error: parsed.error ?? "Send a valid test." },
        { status: 400 },
      );
    }
    await saveTest(parsed.test);
    return NextResponse.json({ test: parsed.test });
  } catch (error) {
    if (error instanceof TestStoreError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error(
      "Admin could not update a test.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not save the test. Please try again." },
      { status: 500 },
    );
  }
}

/** Handles DELETE /api/admin/tests/[id] and removes a test. */
export async function DELETE(
  _request: Request,
  { params }: RouteParams,
): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  const { id } = await params;
  try {
    const removed = await deleteTest(id);
    if (!removed) {
      return NextResponse.json(
        { error: "This test does not exist." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof TestStoreError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error(
      "Admin could not delete a test.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not delete the test. Please try again." },
      { status: 500 },
    );
  }
}
