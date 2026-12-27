import type { PostHog } from "posthog-js";

type EventProps = Record<string, string | number | boolean | null | undefined>;

let client: PostHog | null = null;

/** Keeps the lazily loaded PostHog client so events can be sent later. */
export function setAnalyticsClient(instance: PostHog | null): void {
  client = instance;
}

/** Sends one product event to PostHog. Does nothing when analytics is off. */
export function captureEvent(event: string, properties?: EventProps): void {
  if (typeof window === "undefined" || !client) return;
  try {
    client.capture(event, properties);
  } catch {
    // Analytics must never break the test flow.
  }
}
