import type { Tip } from "../types";
import { getCopy } from "./copy";
import type { LongTurnInsight, RankedCriteria } from "./criteria-ranking";
import type { ReportSignals } from "./report-signals";
import { titleCase } from "./text";

/**
 * Builds up to three deduplicated practice tips, weakest criterion first.
 *
 * @param ranking - Criteria ordered for coaching.
 * @param signals - Aggregated report signals.
 * @param longTurn - Part 2 long turn insight.
 * @returns Practice tips with a drill for each.
 */
export function buildTips(
  ranking: RankedCriteria,
  signals: ReportSignals,
  longTurn: LongTurnInsight,
): Tip[] {
  const { sortedWeakFirst } = ranking;
  const { fillerRate, allErrors } = signals;
  const tipCandidates: Tip[] = [];

  if (
    longTurn.answer &&
    longTurn.isShort &&
    longTurn.answer.source === "voice" &&
    longTurn.answer.durationSec > 0
  ) {
    tipCandidates.push({
      title: "Fill the long turn",
      detail: `Your Part 2 answer lasted ${Math.round(
        longTurn.answer.durationSec,
      )} seconds. A full long turn needs about 90–120 seconds of developed ideas.`,
      drill:
        "Use the four cue-card prompts as four 25-second blocks and time yourself once.",
    });
  }
  if (fillerRate >= 2) {
    tipCandidates.push({
      title: "Swap fillers for a pause",
      detail: `Fillers made up about ${fillerRate.toFixed(
        1,
      )}% of your words. A short silent pause sounds more confident than "um" or "you know".`,
      drill:
        "Re-record one Part 3 answer and pause for one second each time you want to fill a gap.",
    });
  }
  if (allErrors.length > 0) {
    const error = allErrors[0];
    tipCandidates.push({
      title: `Fix: "${titleCase(error.said)}"`,
      detail: `You said "${error.said}". The natural form is "${error.fix}".`,
      drill:
        "Say the correct phrase five times, then use it in a new sentence about your own experience.",
    });
  }
  for (const criterion of sortedWeakFirst) {
    const copy = getCopy(criterion.key, criterion.band);
    tipCandidates.push({
      title: copy.title,
      detail: copy.detail,
      drill: copy.drill,
    });
  }
  const genericTips: Tip[] = [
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
    seenTitles.add(key);
    tips.push(tip);
    if (tips.length === 3) break;
  }
  return tips;
}
