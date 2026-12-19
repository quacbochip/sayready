import "server-only";

import * as Sentry from "@sentry/nextjs";

/** Sends a handled server error to Sentry when error monitoring is configured. */
export function captureServerError(
  error: unknown,
  context?: Record<string, unknown>,
): void {
  if (
    !process.env.SENTRY_DSN?.trim() &&
    !process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()
  ) {
    return;
  }
  Sentry.captureException(error, context ? { extra: context } : undefined);
}
