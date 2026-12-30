import type { Report } from "@/lib/types";

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/**
 * Builds the notice that explains how to read the report estimate.
 */
export function noticeForReport(
  report: Report,
  t: Translate,
  allTyped = false,
): string {
  const base =
    report.source === "ai"
      ? t("report.noticeAi")
      : report.notice
        ? t("report.noticePractice", { notice: report.notice })
        : t("report.noticeDefault");
  const quickNote =
    report.mode === "quick" ? t("report.noticeQuick") : "";
  const typedNote = allTyped ? t("report.noticeTyped") : "";
  return `${base}${quickNote}${typedNote}`;
}

/** Link for retaking a test, with the same test and mode when known. */
export function retakeHref(mode: string, testId?: string): string {
  const params = new URLSearchParams();
  params.set("mode", mode === "quick" ? "quick" : "full");
  if (testId) params.set("test", testId);
  params.set("retake", "1");
  return `/test?${params.toString()}`;
}

/**
 * Builds the short method note at the end of the report.
 */
export function methodNote(report: Report, t: Translate): string {
  return report.source === "ai"
    ? t("report.methodAi")
    : t("report.methodPractice");
}
