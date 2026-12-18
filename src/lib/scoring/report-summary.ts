import type { TestMode } from "../questions";
import type { CriterionResult } from "../types";
import type { RankedCriteria } from "./criteria-ranking";

export interface ReportNarrative {
  headline: string;
  summary: string;
}

function buildHeadline(
  overall: number,
  weakest: CriterionResult,
): string {
  if (weakest.band !== null && weakest.band >= 7.0) {
    return "Confident, fluent and ready for more.";
  }
  if (overall >= 7.0) {
    return "Strong answers. Small tweaks will lift your band.";
  }
  if (weakest.key === "fluency") {
    return "A clear start. Now build longer answers.";
  }
  if (weakest.key === "vocabulary") {
    return "Clear ideas. Sharper words will lift your score.";
  }
  if (weakest.key === "grammar") {
    return "Good meaning. More sentence range is next.";
  }
  if (weakest.band === null) {
    return "Nice work. Add your voice to complete the picture.";
  }
  return "Strong ideas. A steadier delivery will help.";
}

/**
 * Builds the headline and summary paragraph for a practice report.
 *
 * @param mode - Test mode.
 * @param overall - Rounded overall band.
 * @param ranking - Criteria ordered for coaching.
 * @returns Headline and summary text.
 */
export function buildReportSummary(
  mode: TestMode,
  overall: number,
  ranking: RankedCriteria,
): ReportNarrative {
  const { weakest, strongest } = ranking;
  const overallClause = `You scored an estimated Band ${overall.toFixed(1)} on this ${
    mode === "quick" ? "quick practice" : "full mock test"
  }.`;
  const detailClause = strongest
    ? `Your strongest area was ${strongest.label} (${(strongest.band as number).toFixed(
        1,
      )}), while ${weakest.label} (${
        weakest.band === null ? "not assessed" : weakest.band.toFixed(1)
      }) has the most room to grow.`
    : `Focus next on ${weakest.label}.`;
  const closingClause =
    weakest.key === "pronunciation" && weakest.band === null
      ? "Retake with your microphone to complete the delivery picture."
      : `Start with this: ${weakest.tip}`;
  return {
    headline: buildHeadline(overall, weakest),
    summary: `${overallClause} ${detailClause} ${closingClause}`,
  };
}
