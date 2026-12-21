import { CORE_MESSAGES } from "./messages/core";
import { TEST_MESSAGES } from "./messages/test";
import { REPORT_MESSAGES } from "./messages/report";
import { LEGAL_MESSAGES } from "./messages/legal";
import { PROGRESS_MESSAGES } from "./messages/progress";

export type Lang = "vi" | "en";

const ALL = [
  ...CORE_MESSAGES,
  ...TEST_MESSAGES,
  ...REPORT_MESSAGES,
  ...LEGAL_MESSAGES,
  ...PROGRESS_MESSAGES,
];
const EN: Record<string, string> = {};
const VI: Record<string, string> = {};
for (const [key, en, vi] of ALL) {
  EN[key] = en;
  VI[key] = vi;
}

export type MessageKey = string;

/** Translates one key and fills {name} placeholders. Falls back to English, then the key. */
export function translate(
  lang: Lang,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const table = lang === "vi" ? VI : EN;
  let text = table[key] ?? EN[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function hasMessage(key: MessageKey): boolean {
  return key in EN;
}

/** Detects the first-visit language from navigator.language. */
export function detectBrowserLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  const code = (navigator.language || "").toLowerCase();
  return code.startsWith("vi") ? "vi" : "en";
}

export const LANG_STORAGE_KEY = "saythi:v1:lang";
export const LANG_COOKIE_NAME = "saythi_lang";

/** Formats a stored date for the chosen language. */
export function formatDateLang(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  // A date-only value (YYYY-MM-DD) must not shift to the previous day in
  // time zones behind UTC.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso.trim());
  return new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(dateOnly ? { timeZone: "UTC" } : {}),
  }).format(date);
}

/** Returns a short Vietnamese/English level label for an estimated band. */
export function levelLabelForBand(band: number, lang: Lang): string {
  const levels: [number, string, string][] = [
    [8.5, "Expert user", "Người dùng thành thạo"],
    [7.5, "Very good user", "Người dùng rất tốt"],
    [6.5, "Good user", "Người dùng tốt"],
    [5.5, "Competent user", "Người dùng khá"],
    [4.5, "Modest user", "Người dùng trung bình"],
    [3.5, "Limited user", "Người dùng hạn chế"],
    [2.5, "Extremely limited user", "Người dùng rất hạn chế"],
    [1.5, "Intermittent user", "Người dùng không đều"],
    [0.5, "Non-user", "Chưa dùng được"],
  ];
  for (const [threshold, en, vi] of levels) {
    if (band >= threshold) return lang === "vi" ? vi : en;
  }
  return lang === "vi" ? "Chưa làm bài" : "Did not attempt";
}

/** Maps a microphone error to a clear, localized message with the typing fallback. */
export function micErrorMessage(error: unknown, lang: Lang): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") {
    return translate(lang, "mic.blocked");
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return translate(lang, "mic.notFound");
  }
  if (name === "NotReadableError") {
    return translate(lang, "mic.busy");
  }
  return translate(lang, "mic.generic");
}

/** Short Vietnamese explanation for each English criterion name. */
export function criterionViHint(key: string): string {
  switch (key) {
    case "fluency":
      return "Độ trôi chảy và mạch lạc";
    case "vocabulary":
      return "Từ vựng";
    case "grammar":
      return "Ngữ pháp";
    case "pronunciation":
      return "Phát âm";
    default:
      return "";
  }
}
