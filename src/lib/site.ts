const raw =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://saythi.vizy-ai.com")
    .trim()
    .replace(/\/+$/, "");

/** Public site origin used for canonical links, sitemap and robots. */
export const SITE_URL = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
