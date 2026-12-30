import type { Lang } from "../i18n";
import type { Part } from "../questions";
import type { AnswerRecord, CriterionKey } from "../types";
import { PART_TARGET_WORDS } from "./constants";
import { CRITERION_COPY } from "./copy-data";
import { CRITERION_COPY_VI } from "./copy-data-vi";
import { firstFiller, firstSentence } from "./evidence";
import { titleCase } from "./text";
import type { AnswerMetrics, CopyBlock, TierOrNone } from "./types";

/**
 * Maps a criterion band to a coaching copy tier.
 *
 * @param band - Criterion band or null when not assessed.
 * @returns Copy tier key.
 */
export function tierFor(band: number | null): TierOrNone {
  if (band === null) return "none";
  if (band >= 7.25) return "high";
  if (band >= 5.75) return "mid";
  return "low";
}

/**
 * Selects the coaching copy block for a criterion and band.
 *
 * @param key - Criterion key.
 * @param band - Criterion band or null when not assessed.
 * @param lang - Feedback language; English by default.
 * @returns Copy block for summaries, tips, and drills.
 */
export function getCopy(
  key: CriterionKey,
  band: number | null,
  lang: Lang = "en",
): CopyBlock {
  const tier = tierFor(band);
  const bank = lang === "vi" ? CRITERION_COPY_VI[key] : CRITERION_COPY[key];
  return bank[tier] ?? bank.mid ?? bank.low ?? bank.none!;
}

/**
 * Builds a short feedback note for one answer.
 *
 * @param metrics - Extracted metrics for the answer.
 * @param answer - Original answer record.
 * @param part - Test part.
 * @param advancedHits - Advanced words or phrases found in the answer.
 * @param lang - Feedback language; English by default.
 * @returns Concise answer-specific feedback.
 */
export function buildAnswerNote(
  metrics: AnswerMetrics,
  answer: AnswerRecord,
  part: Part,
  advancedHits: string[],
  lang: Lang = "en",
): string {
  const target = PART_TARGET_WORDS[part];
  const isPartTwo = part === 2;
  const vi = lang === "vi";
  const quote = firstSentence(answer.transcript, 70);
  const filler = firstFiller(answer.transcript);

  if (isPartTwo && answer.source === "voice" && answer.durationSec > 0) {
    if (answer.durationSec < 75) {
      const start = quote ? ` You said "${quote}".` : "";
      return vi
        ? `Khởi đầu tốt, nhưng phần nói dài chỉ kéo dài ${Math.round(
            answer.durationSec,
          )} giây.${quote ? ` Bạn nói "${quote}".` : ""} Hãy nhắm 90–120 giây và nói đủ bốn gợi ý.`
        : `A good start, but your long turn lasted ${Math.round(
            answer.durationSec,
          )} seconds.${start} Aim for 90–120 seconds and cover all four prompts.`;
    }
  }
  if (isPartTwo && metrics.words < target * 0.55) {
    return vi
      ? `Phần nói dài này còn ngắn (${metrics.words} từ)${quote ? `: "${quote}"` : ""}. Hãy dùng thêm một gợi ý trên thẻ và thêm chi tiết.`
      : `This long turn was short (${metrics.words} words)${quote ? `: "${quote}"` : ""}. Use another prompt from the card and add a detail.`;
  }
  if (metrics.words < 8) {
    return vi
      ? `Câu trả lời này quá ngắn${quote ? ` ("${quote}")` : ""}. Lần sau hãy nói một ý đầy đủ kèm lý do.`
      : `This answer was very short${quote ? ` ("${quote}")` : ""}. Give one full idea with a reason next time.`;
  }
  if (metrics.fillerCount >= 2 || metrics.fillerPenalty >= 0.7) {
    const word = filler?.word ?? "um";
    return vi
      ? `Ý của bạn rõ${quote ? ` ("${quote}")` : ""}. Bạn dùng ${metrics.fillerCount} từ đệm như "${word}"; hãy ngừng lại thay vì nói từ đệm.`
      : `Your idea was clear${quote ? ` ("${quote}")` : ""}. You used ${metrics.fillerCount} filler${
          metrics.fillerCount === 1 ? "" : "s"
        } such as "${word}"; pause instead.`;
  }
  if (metrics.errors.length > 0) {
    const error = metrics.errors[0];
    return vi
      ? `Ý rõ. Chú ý cách sửa này: "${titleCase(error.said)}" → "${error.fix}".`
      : `Clear idea. Watch this fix: "${titleCase(error.said)}" → "${error.fix}".`;
  }
  if (advancedHits.length > 0) {
    const examples = advancedHits
      .slice(0, 2)
      .map((hit) => `"${hit}"`)
      .join(vi ? " và " : " and ");
    if (isPartTwo && answer.source === "voice" && answer.durationSec >= 75) {
      return vi
        ? `Bạn giữ được phần nói dài và dùng ${examples} tự nhiên. Hãy giữ chi tiết và nhịp nói đó.`
        : `You sustained the long turn and used ${examples} naturally. Keep that detail and pace.`;
    }
    return vi
      ? `Câu trả lời tốt. Bạn dùng ${examples} tự nhiên để làm rõ ý.`
      : `Strong answer. You used ${examples} naturally to support your point.`;
  }
  if (metrics.words < target * 0.65) {
    return vi
      ? `Ý của bạn rõ${quote ? ` ("${quote}")` : ""}, nhưng cần thêm chi tiết. Hãy thêm một lý do và một ví dụ cụ thể.`
      : `Your idea is clear${quote ? ` ("${quote}")` : ""}, but it needs more detail. Add a reason and a specific example.`;
  }
  return vi
    ? `Câu trả lời rõ ý, đúng chủ đề và đủ chi tiết${quote ? ` ("${quote}")` : ""}. Thêm một ví dụ cụ thể sẽ làm câu trả lời đáng nhớ hơn.`
    : `Clear, on-topic answer with enough detail${quote ? ` ("${quote}")` : ""}. One specific example would make it more memorable.`;
}
