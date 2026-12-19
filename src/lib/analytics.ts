import posthog from "posthog-js";

type EventProps = Record<string, string | number | boolean | null | undefined>;

/** Sends one product event to PostHog. Does nothing when analytics is off. */
export function captureEvent(event: string, properties?: EventProps): void {
  if (typeof window === "undefined") return;
  if (!(posthog as { __loaded?: boolean }).__loaded) return;
  try {
    posthog.capture(event, properties);
  } catch {
    // Analytics must never break the test flow.
  }
}
