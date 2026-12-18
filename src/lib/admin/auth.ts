import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sayready_admin";
const DEV_PASSWORD = "sayready-admin";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

/**
 * Returns the configured admin password.
 * In local development a fallback password is used when ADMIN_PASSWORD is unset.
 * In production the admin area stays locked until ADMIN_PASSWORD is set.
 */
export function getAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) return configured;
  return process.env.NODE_ENV === "production" ? null : DEV_PASSWORD;
}

export function adminToken(password: string): string {
  return createHmac("sha256", `sayready-admin:${password}`)
    .update("sayready-admin-session-v1")
    .digest("hex");
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  };
}

/** Checks the signed admin cookie on the current request. */
export async function isAdmin(): Promise<boolean> {
  const password = getAdminPassword();
  if (!password) return false;
  const store = await cookies();
  const value = store.get(ADMIN_COOKIE)?.value;
  if (!value) return false;
  const expected = adminToken(password);
  if (value.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
