import { NextResponse } from "next/server";

import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminToken,
  getAdminPassword,
} from "@/lib/admin/auth";

/** Handles POST /api/admin/login and sets the admin session cookie. */
export async function POST(request: Request): Promise<NextResponse> {
  const password = getAdminPassword();
  if (!password) {
    return NextResponse.json(
      {
        error:
          "Admin access is locked. Set ADMIN_PASSWORD on the server, then try again.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid request." }, { status: 400 });
  }
  const input =
    typeof body === "object" && body !== null && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof input !== "string" || input !== password) {
    return NextResponse.json(
      { error: "That password is not correct." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: adminToken(password),
    ...adminCookieOptions(),
  });
  return response;
}
