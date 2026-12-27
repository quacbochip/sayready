import { setAnalyticsClient } from "@/lib/analytics";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const posthogToken =
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  process.env.NEXT_PUBLIC_POSTHOG_KEY;

/**
 * Runs one task when the page is free for extra work: after the load event
 * and when the main thread is idle, or at the first user input, whichever
 * comes first. This keeps monitoring scripts away from first paint and
 * hydration.
 */
function whenPageIsIdle(task: () => void): void {
  if (typeof window === "undefined") return;
  let started = false;
  const run = () => {
    if (started) return;
    started = true;
    window.removeEventListener("pointerdown", run);
    window.removeEventListener("keydown", run);
    window.removeEventListener("scroll", run, true);
    task();
  };
  window.addEventListener("pointerdown", run, { passive: true });
  window.addEventListener("keydown", run);
  window.addEventListener("scroll", run, { passive: true, capture: true });
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 3000 });
    } else {
      window.setTimeout(run, 1500);
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

if (sentryDsn) {
  whenPageIsIdle(() => {
    void import("@sentry/nextjs")
      .then((Sentry) => {
        Sentry.init({
          dsn: sentryDsn,
          environment: process.env.NODE_ENV,
          tracesSampleRate: 0.1,
        });
      })
      .catch(() => {});
  });
}

if (posthogToken) {
  whenPageIsIdle(() => {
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
