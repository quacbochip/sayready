import "server-only";

import { clientIdentifier } from "@/lib/rate-limit";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** True when Cloudflare Turnstile bot protection has a secret key. */
export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export type TurnstileCheck =
  | { ok: true }
  | { ok: false; reason: "missing_token" | "rejected" };

/**
 * Checks the x-turnstile-token header with Cloudflare Turnstile.
 * When TURNSTILE_SECRET_KEY is blank, protection is off and every request
 * passes, so the app works without the optional keys.
 * The check fails open when Cloudflare cannot be reached, so a Cloudflare
 * outage does not block real users.
 * With allowMissingToken, a request without a token passes; a token that is
 * present is always checked. POST /api/assess uses this for the first tests
 * of a day, before the bot check starts.
 */
export async function verifyTurnstile(
  request: Request,
  options?: { allowMissingToken?: boolean },
): Promise<TurnstileCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return { ok: true };

  const token = request.headers.get("x-turnstile-token")?.trim() ?? "";
  if (!token || token.length > 2048) {
    if (options?.allowMissingToken) return { ok: true };
    return { ok: false, reason: "missing_token" };
  }

  try {
    const form = new URLSearchParams({
      secret,
      response: token,
      remoteip: clientIdentifier(request),
    });
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await response.json().catch(() => null)) as {
      success?: boolean;
      "error-codes"?: string[];
    } | null;
    if (data?.success === true) return { ok: true };
    console.warn(
      "Turnstile rejected a request:",
      (data?.["error-codes"] ?? ["unknown"]).join(","),
    );
    return { ok: false, reason: "rejected" };
  } catch (error) {
    console.error(
      "Turnstile check failed; letting the request pass.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return { ok: true };
  }
}
