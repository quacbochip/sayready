import type { AnswerRecord } from "../types";
import { STRENGTH_COPY } from "./copy-data";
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
 * @returns Strength statements in display order.
 */
export function buildStrengths(
  answers: AnswerRecord[],
  ranking: RankedCriteria,
  signals: ReportSignals,
  longTurn: LongTurnInsight,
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

  if (strongest) {
    strengths.push(
      `${strongest.label} was your strongest area (${(strongest.band as number).toFixed(
        1,
      )}). ${STRENGTH_COPY[strongest.key][tierFor(strongest.band)]}`,
    );
  }
  if (allAdvancedHits.length > 0) {
    const examples = allAdvancedHits
      .slice(0, 3)
      .map((hit) => `"${hit}"`)
      .join(", ");
    strengths.push(`You used precise words and phrases such as ${examples}.`);
  }
  if (longTurn.isSustained) {
    strengths.push("You sustained the long turn and kept adding useful detail.");
  }
  if (totalMarkers >= Math.max(3, answers.length)) {
    strengths.push("You guided the listener with linking phrases and signposts.");
  }
  if (hasVoice && totalFillers === 0) {
    strengths.push("You spoke without relying on filler words such as 'um' or 'you know'.");
  }
  if (allErrors.length === 0 && totalWords >= 90) {
    strengths.push("Your sentence control held up with almost no repeated errors.");
  }
  if (strengths.length === 0) {
    strengths.push("You completed every question and gave us a full sample to review.");
  }

  return strengths.slice(0, 4);
}
