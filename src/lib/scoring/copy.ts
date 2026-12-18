import type { Part } from "../questions";
import type { AnswerRecord, CriterionKey } from "../types";
import { PART_TARGET_WORDS } from "./constants";
import { CRITERION_COPY } from "./copy-data";
import { titleCase } from "./text";
import type {
  AnswerMetrics,
  CopyBlock,
  TierOrNone,
} from "./types";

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
 * @returns Copy block for summaries, tips, and drills.
 */
export function getCopy(key: CriterionKey, band: number | null): CopyBlock {
  const tier = tierFor(band);
  const bank = CRITERION_COPY[key];
  return bank[tier] ?? bank.mid ?? bank.low ?? bank.none!;
}

/**
 * Builds a short feedback note for one answer.
 *
 * @param metrics - Extracted metrics for the answer.
 * @param answer - Original answer record.
 * @param part - Test part.
 * @param advancedHits - Advanced words or phrases found in the answer.
 * @returns Concise answer-specific feedback.
 */
export function buildAnswerNote(
  metrics: AnswerMetrics,
  answer: AnswerRecord,
  part: Part,
  advancedHits: string[],
): string {
  const target = PART_TARGET_WORDS[part];
  const isPartTwo = part === 2;

  if (isPartTwo && answer.source === "voice" && answer.durationSec > 0) {
    if (answer.durationSec < 75) {
      return `A good start, but your long turn lasted ${Math.round(
        answer.durationSec,
      )} seconds. Aim for 90–120 seconds and cover all four prompts.`;
    }
  }
  if (isPartTwo && metrics.words < target * 0.55) {
    return `This long turn was short (${metrics.words} words). Use another prompt from the card and add a detail.`;
  }
  if (metrics.words < 8) {
    return "This answer was very short. Give one full idea with a reason next time.";
  }
  if (metrics.fillerCount >= 2 || metrics.fillerPenalty >= 0.7) {
    return `Your idea was clear. You used ${metrics.fillerCount} filler${
      metrics.fillerCount === 1 ? "" : "s"
    } such as "um" or "you know"; pause instead.`;
  }
  if (metrics.errors.length > 0) {
    const error = metrics.errors[0];
    return `Clear idea. Watch this fix: "${titleCase(error.said)}" → "${error.fix}".`;
  }
  if (advancedHits.length > 0) {
    const examples = advancedHits
      .slice(0, 2)
      .map((hit) => `"${hit}"`)
      .join(" and ");
    if (isPartTwo && answer.source === "voice" && answer.durationSec >= 75) {
      return `You sustained the long turn and used ${examples} naturally. Keep that detail and pace.`;
    }
    return `Strong answer. You used ${examples} naturally to support your point.`;
  }
  if (metrics.words < target * 0.65) {
    return "Your idea is clear, but it needs more detail. Add a reason and a specific example.";
  }
  return "Clear, on-topic answer with enough detail. One specific example would make it more memorable.";
}
