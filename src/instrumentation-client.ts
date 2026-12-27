import { setAnalyticsClient } from "@/lib/analytics";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const posthogToken =
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  process.env.NEXT_PUBLIC_POSTHOG_KEY;

// Monitoring libraries are loaded only when they are configured, after the
// page is interactive, so they do not delay the first paint.
if (sentryDsn) {
  void import("@sentry/nextjs")
    .then((Sentry) => {
      Sentry.init({
        dsn: sentryDsn,
        environment: process.env.NODE_ENV,
        tracesSampleRate: 0.1,
      });
    })
    .catch(() => {});
}

if (posthogToken) {
  void import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(posthogToken, {
        api_host:
          process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
        defaults: "2026-08-30",
        capture_pageview: "history_change",
        person_profiles: "identified_only",
      });
      setAnalyticsClient(posthog);
    })
    .catch(() => {});
}

/** Reports route changes to Sentry when it is enabled. */
export function onRouterTransitionStart(
  url: string,
  navigationType: "push" | "replace" | "traverse",
): void {
  if (!sentryDsn) return;
  void import("@sentry/nextjs")
    .then((Sentry) => {
      Sentry.captureRouterTransitionStart(url, navigationType);
    })
    .catch(() => {});
}
