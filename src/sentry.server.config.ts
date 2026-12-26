import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  // Recorded audio is sent in request bodies. Never attach them to errors.
  beforeSend(event) {
    if (event.request) delete event.request.data;
    return event;
  },
});
