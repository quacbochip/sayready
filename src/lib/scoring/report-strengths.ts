import type { Lang } from "../i18n";
import type { AnswerRecord } from "../types";
import { STRENGTH_COPY } from "./copy-data";
import { STRENGTH_COPY_VI } from "./copy-data-vi";
import { tierFor } from "./copy";
import type { LongTurnInsight, RankedCriteria } from "./criteria-ranking";
import type { ReportSignals } from "./report-signals";

/**
 * Collects up to four evidence-based strengths for the report.
 *
 * @param answers - Original answer records.
 * @param ranking - Criteria ordered for coaching.
 * @param signals - Aggregated report signals.
 * @param longTurn - Part 2 long turn insight.
 * @param lang - Feedback language; English by default.
 * @returns Strength statements in display order.
 */
export function buildStrengths(
  answers: AnswerRecord[],
  ranking: RankedCriteria,
  signals: ReportSignals,
  longTurn: LongTurnInsight,
  lang: Lang = "en",
): string[] {
  const { strongest } = ranking;
  const {
    allAdvancedHits,
    totalMarkers,
    hasVoice,
    totalFillers,
    allErrors,
    totalWords,
  } = signals;
  const strengths: string[] = [];
  const vi = lang === "vi";
  const copyBank = vi ? STRENGTH_COPY_VI : STRENGTH_COPY;

  if (strongest) {
    strengths.push(
      vi
        ? `${strongest.label} là điểm mạnh nhất của bạn (${(
            strongest.band as number
          ).toFixed(1)}). ${copyBank[strongest.key][tierFor(strongest.band)]}`
        : `${strongest.label} was your strongest area (${(
            strongest.band as number
          ).toFixed(1)}). ${copyBank[strongest.key][tierFor(strongest.band)]}`,
    );
  }
  if (allAdvancedHits.length > 0) {
    const examples = allAdvancedHits
      .slice(0, 3)
      .map((hit) => `"${hit}"`)
      .join(", ");
    strengths.push(
      vi
        ? `Bạn đã dùng từ và cụm từ chính xác như ${examples}.`
        : `You used precise words and phrases such as ${examples}.`,
    );
  }
  if (longTurn.isSustained) {
    strengths.push(
      vi
        ? "Bạn giữ được phần nói dài và liên tục thêm chi tiết."
        : "You sustained the long turn and kept adding useful detail.",
    );
  }
  if (totalMarkers >= Math.max(3, answers.length)) {
    strengths.push(
      vi
        ? "Bạn dẫn dắt người nghe bằng các cụm từ nối ý."
        : "You guided the listener with linking phrases and signposts.",
    );
  }
  if (hasVoice && totalFillers === 0) {
    strengths.push(
      vi
        ? "Bạn nói mà không dựa vào từ đệm như 'um' hay 'you know'."
        : "You spoke without relying on filler words such as 'um' or 'you know'.",
    );
  }
  if (allErrors.length === 0 && totalWords >= 90) {
    strengths.push(
      vi
        ? "Câu cú của bạn ổn định, gần như không lặp lỗi."
        : "Your sentence control held up with almost no repeated errors.",
    );
  }
  if (strengths.length === 0) {
    strengths.push(
      vi
        ? "Bạn đã hoàn thành mọi câu hỏi và cho chúng tôi đủ câu trả lời để nhận xét."
        : "You completed every question and gave us a full sample to review.",
    );
  }

  return strengths.slice(0, 4);
}
