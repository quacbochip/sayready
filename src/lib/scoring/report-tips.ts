import type { Lang } from "../i18n";
import type { Tip } from "../types";
import { getCopy } from "./copy";
import type { LongTurnInsight, RankedCriteria } from "./criteria-ranking";
import type { ReportSignals } from "./report-signals";
import { titleCase } from "./text";

const PRONUNCIATION_TIP_PATTERN =
  /\b(pronunciation|intonation)\b|phát âm|ngữ điệu|âm cuối|final sound/i;

/**
 * Builds up to three deduplicated practice tips, weakest criterion first.
 *
 * @param ranking - Criteria ordered for coaching.
 * @param signals - Aggregated report signals.
 * @param longTurn - Part 2 long turn insight.
 * @param lang - Feedback language; English by default.
 * @returns Practice tips with a drill for each.
 */
export function buildTips(
  ranking: RankedCriteria,
  signals: ReportSignals,
  longTurn: LongTurnInsight,
  lang: Lang = "en",
): Tip[] {
  const { sortedWeakFirst } = ranking;
  const hasPronunciation = sortedWeakFirst.some(
    (criterion) => criterion.key === "pronunciation" && criterion.band !== null,
  );
  const { fillerRate, allErrors } = signals;
  const vi = lang === "vi";
  const tipCandidates: Tip[] = [];

  if (
    longTurn.answer &&
    longTurn.isShort &&
    longTurn.answer.source === "voice" &&
    longTurn.answer.durationSec > 0
  ) {
    tipCandidates.push({
      title: vi ? "Nói đủ phần nói dài" : "Fill the long turn",
      detail: vi
        ? `Câu trả lời Part 2 của bạn kéo dài ${Math.round(
            longTurn.answer.durationSec,
          )} giây. Một phần nói dài đầy đủ cần khoảng 90–120 giây nội dung phát triển.`
        : `Your Part 2 answer lasted ${Math.round(
            longTurn.answer.durationSec,
          )} seconds. A full long turn needs about 90–120 seconds of developed ideas.`,
      drill: vi
        ? "Dùng bốn gợi ý trên thẻ làm bốn đoạn 25 giây và bấm giờ một lần."
        : "Use the four cue-card prompts as four 25-second blocks and time yourself once.",
    });
  }
  if (fillerRate >= 2) {
    tipCandidates.push({
      title: vi ? "Thay từ đệm bằng chỗ ngừng" : "Swap fillers for a pause",
      detail: vi
        ? `Từ đệm chiếm khoảng ${fillerRate.toFixed(
            1,
          )}% số từ của bạn. Một chỗ ngừng ngắn nghe tự tin hơn "um" hay "you know".`
        : `Fillers made up about ${fillerRate.toFixed(
            1,
          )}% of your words. A short silent pause sounds more confident than "um" or "you know".`,
      drill: vi
        ? "Ghi âm lại một câu trả lời Part 3 và ngừng một giây mỗi khi muốn nói từ đệm."
        : "Re-record one Part 3 answer and pause for one second each time you want to fill a gap.",
    });
  }
  if (allErrors.length > 0) {
    const error = allErrors[0];
    tipCandidates.push({
      title: vi
        ? `Sửa lỗi: "${titleCase(error.said)}"`
        : `Fix: "${titleCase(error.said)}"`,
      detail: vi
        ? `Bạn nói "${error.said}". Cách nói tự nhiên là "${error.fix}".`
        : `You said "${error.said}". The natural form is "${error.fix}".`,
      drill: vi
        ? "Nói câu đúng năm lần, rồi dùng nó trong một câu mới về trải nghiệm của bạn."
        : "Say the correct phrase five times, then use it in a new sentence about your own experience.",
    });
  }
  for (const criterion of sortedWeakFirst) {
    if (criterion.key === "pronunciation" && criterion.band === null) continue;
    const copy = getCopy(criterion.key, criterion.band, lang);
    tipCandidates.push({
      title: copy.title,
      detail: copy.detail,
      drill: copy.drill,
    });
  }
  const genericTips: Tip[] = vi
    ? [
        {
          title: "Thêm một ví dụ cụ thể",
          detail:
            "Tên riêng, con số, địa điểm và một khoảnh khắc ngắn làm câu trả lời sinh động và dễ theo hơn.",
          drill:
            "Lấy một câu trả lời hôm nay và thêm hai câu ví dụ từ cuộc sống của bạn.",
        },
        {
          title: "Ghi âm rồi nghe lại",
          detail:
            "Nghe lại câu trả lời một lần giúp bạn thấy từ đệm, âm cuối bị nuốt và chỗ nối ý chưa rõ nhanh hơn mọi danh sách kiểm tra.",
          drill:
            "Ghi âm một câu trả lời Part 3, nghe lại một lần, rồi ghi lại với một điểm đã sửa.",
        },
      ]
    : [
        {
          title: "Add one specific example",
          detail:
            "Names, numbers, places and short moments make an answer vivid and easier to follow.",
          drill:
            "Take one answer you gave today and add a two-sentence example from your own life.",
        },
        {
          title: "Record and listen back",
          detail:
            "Hearing your own answer once shows you fillers, rushed endings and unclear links faster than any checklist.",
          drill:
            "Record one Part 3 answer tomorrow, listen once, and re-record it with one improvement.",
        },
      ];
  for (const tip of genericTips) tipCandidates.push(tip);

  const tips: Tip[] = [];
  const seenTitles = new Set<string>();
  for (const tip of tipCandidates) {
    const key = tip.title.toLowerCase();
    if (seenTitles.has(key)) continue;
    if (
      !hasPronunciation &&
      PRONUNCIATION_TIP_PATTERN.test(`${tip.title} ${tip.detail} ${tip.drill}`)
    ) {
      continue;
    }
    seenTitles.add(key);
    tips.push(tip);
    if (tips.length === 3) break;
  }
  return tips;
}
