import { setAnalyticsClient } from "@/lib/analytics";
import { logClientError, setClientErrorSink } from "@/lib/client-errors";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const posthogToken =
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  process.env.NEXT_PUBLIC_POSTHOG_KEY;

const INTERACTION_EVENTS = ["pointerdown", "touchstart", "keydown"] as const;

let sentryReady = false;

/**
 * Runs one task at the first user interaction (tap, click, or key press).
 * Monitoring scripts stay off the page until then, so they do not delay
 * first paint, hydration, or the first Lighthouse audit window.
 */
function onFirstInteraction(task: () => void): void {
  if (typeof window === "undefined") return;
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    for (const name of INTERACTION_EVENTS) {
      window.removeEventListener(name, run);
    }
    task();
  };
  for (const name of INTERACTION_EVENTS) {
    window.addEventListener(name, run, { passive: true });
  }
}

if (sentryDsn) {
  onFirstInteraction(() => {
    void import("@sentry/nextjs")
      .then((Sentry) => {
        Sentry.init({
          dsn: sentryDsn,
          environment: process.env.NODE_ENV,
          tracesSampleRate: 0.1,
        });
        sentryReady = true;
        setClientErrorSink((error, context) => {
          Sentry.captureException(error, { extra: context });
        });
      })
      .catch(() => {});
  });
}

if (posthogToken) {
  onFirstInteraction(() => {
    void import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(posthogToken, {
          api_host:
            process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
          defaults: "2026-08-30",
          capture_pageview: "history_change",
          person_profiles: "identified_only",
          disable_surveys: true,
        });
        setAnalyticsClient(posthog);
      })
      .catch(() => {});
  });
}

// Client errors carry the test session id and short area labels only.
// They never include audio, transcripts or answer text.
if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => {
    logClientError(event.error ?? new Error(event.message), {
      area: "window_error",
    });
  });
  window.addEventListener("unhandledrejection", (event) => {
    logClientError(event.reason, { area: "unhandled_rejection" });
  });
}

/** Reports route changes to Sentry after Sentry has started. */
export function onRouterTransitionStart(
  url: string,
  navigationType: "push" | "replace" | "traverse",
): void {
  if (!sentryDsn || !sentryReady) return;
  void import("@sentry/nextjs")
    .then((Sentry) => {
      Sentry.captureRouterTransitionStart(url, navigationType);
    })
    .catch(() => {});
}
