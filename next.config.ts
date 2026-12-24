import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Public pages are static and identical for every visitor. A short shared
// cache keeps deploys fast to see while still letting a CDN cache the HTML.
const PUBLIC_PAGE_HEADERS = [
  {
    key: "Cache-Control",
    value: "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
  },
];

const PUBLIC_PAGE_SOURCES = [
  "/",
  "/test",
  "/report",
  "/progress",
  "/about",
  "/privacy",
  "/terms",
  "/guides",
  "/guides/:slug*",
];

// Pre-made question MP3 files never change: a new text makes a new file name.
const STATIC_AUDIO_HEADERS = [
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["pg"],
  async headers() {
    return [
      ...PUBLIC_PAGE_SOURCES.map((source) => ({
        source,
        headers: PUBLIC_PAGE_HEADERS,
      })),
      { source: "/audio/questions/:path*", headers: STATIC_AUDIO_HEADERS },
      { source: "/audio/guides/:path*", headers: STATIC_AUDIO_HEADERS },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN?.trim();

// Source map upload is optional. Error reporting still works with a DSN alone.
export default sentryAuthToken
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: sentryAuthToken,
      silent: true,
      widenClientFileUpload: true,
    })
  : nextConfig;
