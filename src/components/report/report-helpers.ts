import type { Report } from "@/lib/types";

/**
 * Builds the notice that explains how to read the report estimate.
 */
export function noticeForReport(report: Report): string {
  const base =
    report.source === "ai"
      ? "AI review. Scores are estimated from your transcripts and delivery signals by an AI reviewer. They are not official IELTS results."
      : `Practice estimate. ${
          report.notice ??
          "This report uses our practice estimator, which reads your words, pace and word choice. It is not a human examiner's review."
        }`;
  const quickNote =
    report.mode === "quick"
      ? " Quick practice uses a three-question sample, so treat the band as a rough guide."
      : "";
  return `${base}${quickNote}`;
}

/**
 * Builds the short method note at the end of the report.
 */
export function methodNote(report: Report): string {
  return report.source === "ai"
    ? "This report was written by an AI reviewer from your transcripts and delivery signals. It is a practice estimate, not an official IELTS result."
    : "This report uses our practice estimator, which reads your words, pace and word choice. It is a practice estimate, not an official IELTS result.";
}
