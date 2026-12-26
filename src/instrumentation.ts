import * as Sentry from "@sentry/nextjs";

import { turnstileAfterTests } from "@/lib/turnstile/policy";

/** Logs once at server start whether Turnstile bot protection will run. */
function logBotProtection(): void {
  const hasSecret = Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
  const hasSiteKey = Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim(),
  );
  if (hasSecret && hasSiteKey) {
    const after = turnstileAfterTests();
    console.log(
      after > 0
        ? `[startup] Bot protection (Turnstile): ON. Token required after ${after} tests per device per day.`
        : "[startup] Bot protection (Turnstile): ON. Token required for every test.",
    );
    return;
  }
  const missing: string[] = [];
  if (!hasSecret) missing.push("TURNSTILE_SECRET_KEY");
  if (!hasSiteKey) missing.push("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  console.warn(
    `[startup] Bot protection (Turnstile): OFF. Missing: ${missing.join(", ")}.`,
  );
}

/** Starts the Sentry server or edge SDK when a DSN is configured. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    logBotProtection();
  }
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
