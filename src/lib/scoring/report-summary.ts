import type { Lang } from "../i18n";
import type { TestMode } from "../questions";
import type { CriterionResult } from "../types";
import type { RankedCriteria } from "./criteria-ranking";

export interface ReportNarrative {
  headline: string;
  summary: string;
}

function buildHeadlineVi(overall: number, weakest: CriterionResult): string {
  if (weakest.band !== null && weakest.band >= 7.0) {
    return "Tự tin, trôi chảy và sẵn sàng tiến xa hơn.";
  }
  if (overall >= 7.0) {
    return "Câu trả lời tốt. Chỉnh vài chi tiết nhỏ sẽ tăng band.";
  }
  if (weakest.key === "fluency") {
    return "Khởi đầu rõ ràng. Giờ hãy nói dài hơn.";
  }
  if (weakest.key === "vocabulary") {
    return "Ý rõ. Dùng từ chính xác hơn sẽ tăng điểm.";
  }
  if (weakest.key === "grammar") {
    return "Diễn đạt tốt. Tiếp theo là đa dạng mẫu câu.";
  }
  if (weakest.band === null) {
    return "Làm tốt lắm. Thêm giọng nói để có bức tranh đầy đủ.";
  }
  return "Ý hay. Nói đều và rõ hơn sẽ giúp bạn.";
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
 * @param lang - Feedback language; English by default.
 * @returns Headline and summary text.
 */
export function buildReportSummary(
  mode: TestMode,
  overall: number,
  ranking: RankedCriteria,
  lang: Lang = "en",
): ReportNarrative {
  const { weakest, strongest } = ranking;
  if (lang === "vi") {
    const overallClause = `Bạn được ước lượng Band ${overall.toFixed(
      1,
    )} cho ${mode === "quick" ? "bài luyện nhanh" : "bài thi thử đầy đủ"}.`;
    const detailClause = strongest
      ? `Điểm mạnh nhất của bạn là ${strongest.label} (${(
          strongest.band as number
        ).toFixed(1)}), còn ${weakest.label} (${
          weakest.band === null ? "chưa chấm" : weakest.band.toFixed(1)
        }) có nhiều chỗ để tiến bộ nhất.`
      : `Hãy tập trung tiếp vào ${weakest.label}.`;
    const closingClause =
      weakest.key === "pronunciation" && weakest.band === null
        ? "Hãy làm lại bằng micro để có ước lượng cách nói đầy đủ."
        : `Bắt đầu với: ${weakest.tip}`;
    return {
      headline: buildHeadlineVi(overall, weakest),
      summary: `${overallClause} ${detailClause} ${closingClause}`,
    };
  }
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
