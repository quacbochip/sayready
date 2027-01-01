/**
 * Preloads the self-hosted fonts used above the fold. React moves these
 * <link> tags into <head>, so the fonts start before the CSS is parsed.
 */

import type { Lang } from "@/lib/i18n";

const DISPLAY_LATIN = "/fonts/fraunces-latin-wght-normal.woff2";
const DISPLAY_VIETNAMESE = "/fonts/fraunces-vietnamese-wght-normal.woff2";
const ITALIC_LATIN = "/fonts/fraunces-latin-wght-italic.woff2";
const ITALIC_VIETNAMESE = "/fonts/fraunces-vietnamese-wght-italic.woff2";
const BODY_LATIN = "/fonts/dm-sans-latin-wght-normal.woff2";

export function FontPreloads({
  italic = false,
  lang = "en",
}: {
  italic?: boolean;
  lang?: Lang;
}) {
  // The LCP paragraph uses the body font. Pages with an italic display line
  // preload that face too, so the heading does not shift when the font lands.
  // The Vietnamese subset is only preloaded on Vietnamese pages, so English
  // pages do not preload a file they never use.
  const display =
    lang === "vi" ? [DISPLAY_LATIN, DISPLAY_VIETNAMESE] : [DISPLAY_LATIN];
  const italicFonts =
    lang === "vi" ? [ITALIC_LATIN, ITALIC_VIETNAMESE] : [ITALIC_LATIN];
  const fonts = italic ? [...italicFonts, BODY_LATIN] : [...display, BODY_LATIN];
  return (
    <>
      {fonts.map((href) => (
        <link
          key={href}
          rel="preload"
          href={href}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      ))}
    </>
  );
}
