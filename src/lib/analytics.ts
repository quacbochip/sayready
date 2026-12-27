import type { PostHog } from "posthog-js";

type EventProps = Record<string, string | number | boolean | null | undefined>;

type PendingEvent = { event: string; properties?: EventProps };

const MAX_PENDING = 25;

let client: PostHog | null = null;
let pending: PendingEvent[] = [];

/**
 * Keeps the lazily loaded PostHog client so events can be sent later.
 * Events that were captured before the client was ready are sent now.
 */
export function setAnalyticsClient(instance: PostHog | null): void {
  client = instance;
  if (!client) return;
  const queued = pending;
  pending = [];
  for (const item of queued) {
    try {
      client.capture(item.event, item.properties);
    } catch {
      // Analytics must never break the test flow.
    }
  }
}

/** Sends one product event to PostHog. Does nothing when analytics is off. */
export function captureEvent(event: string, properties?: EventProps): void {
  if (typeof window === "undefined") return;
  if (!client) {
    if (pending.length < MAX_PENDING) pending.push({ event, properties });
    return;
  }
  try {
    client.capture(event, properties);
  } catch {
    // Analytics must never break the test flow.
  }
}
