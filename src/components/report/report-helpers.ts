import type { Report } from "@/lib/types";

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/**
 * Builds the notice that explains how to read the report estimate.
 */
export function noticeForReport(report: Report, t: Translate): string {
  const base =
    report.source === "ai"
      ? t("report.noticeAi")
      : report.notice
        ? t("report.noticePractice", { notice: report.notice })
        : t("report.noticeDefault");
  const quickNote =
    report.mode === "quick" ? t("report.noticeQuick") : "";
  return `${base}${quickNote}`;
}

/**
 * Builds the short method note at the end of the report.
 */
export function methodNote(report: Report, t: Translate): string {
  return report.source === "ai"
    ? t("report.methodAi")
    : t("report.methodPractice");
}
