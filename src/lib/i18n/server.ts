import { cookies, headers } from "next/headers";

import { LANG_COOKIE_NAME, type Lang } from "./index";

/**
 * Picks the initial language on the server: saved cookie first, then the
 * browser's Accept-Language header, then the route default.
 */
export async function getInitialLang(fallback: Lang = "en"): Promise<Lang> {
  try {
    const cookieStore = await cookies();
    const saved = cookieStore.get(LANG_COOKIE_NAME)?.value;
    if (saved === "vi" || saved === "en") return saved;
  } catch {
    // Fall through to headers.
  }
  try {
    const headerStore = await headers();
    const accept = (headerStore.get("accept-language") ?? "").toLowerCase();
    const first = accept.split(",")[0]?.trim() ?? "";
    if (first.startsWith("vi")) return "vi";
    if (first) return "en";
  } catch {
    // Use fallback.
  }
  return fallback;
}
