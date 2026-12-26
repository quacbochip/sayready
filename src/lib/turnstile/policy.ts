/**
 * Bot-check policy for scored tests.
 * Kept free of server-only imports so unit tests can read it.
 */

export const DEFAULT_TESTS_BEFORE_BOT_CHECK = 3;

/**
 * Number of scored tests a device or IP can start in one day before a
 * Turnstile token is needed. 0 means every test needs a token.
 */
export function turnstileAfterTests(): number {
  const raw = process.env.TURNSTILE_AFTER_TESTS;
  if (raw === undefined || raw.trim() === "") {
    return DEFAULT_TESTS_BEFORE_BOT_CHECK;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return DEFAULT_TESTS_BEFORE_BOT_CHECK;
  }
  return Math.floor(parsed);
}

/** True when a request must carry a valid Turnstile token. */
export function needsTurnstileToken(
  priorTests: number,
  threshold: number = turnstileAfterTests(),
): boolean {
  if (threshold <= 0) return true;
  return priorTests >= threshold;
}
