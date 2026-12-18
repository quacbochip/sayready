import { NextResponse } from "next/server";

import { ADMIN_COOKIE, adminCookieOptions } from "@/lib/admin/auth";

/** Handles POST /api/admin/logout and clears the admin session cookie. */
export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: "",
    ...adminCookieOptions(),
    maxAge: 0,
  });
  return response;
}
