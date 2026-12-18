/** Public site origin used for canonical links, sitemap and robots. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sayready.vercel.app"
).replace(/\/+$/, "");
