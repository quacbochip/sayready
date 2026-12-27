/**
 * Preloads the self-hosted fonts used above the fold. React moves these
 * <link> tags into <head>, so the fonts start before the CSS is parsed.
 */

const DISPLAY_FONTS = ["/fonts/fraunces-latin-wght-normal.woff2", "/fonts/fraunces-vietnamese-wght-normal.woff2"];
const ITALIC_FONTS = ["/fonts/fraunces-latin-wght-italic.woff2", "/fonts/fraunces-vietnamese-wght-italic.woff2"];
const BODY_FONTS = ["/fonts/dm-sans-latin-wght-normal.woff2"];

export function FontPreloads({ italic = false }: { italic?: boolean }) {
  // The LCP paragraph uses the body font. Pages with an italic display line
  // preload that face too, so the heading does not shift when the font lands.
  const fonts = italic
    ? [...ITALIC_FONTS, ...BODY_FONTS]
    : [...DISPLAY_FONTS, ...BODY_FONTS];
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
