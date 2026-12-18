import { QUESTIONS, type Question } from "../questions";
import type { AnswerRecord, CriterionResult } from "../types";
import type { AnswerMetrics } from "./types";

export interface RankedCriteria {
  sortedWeakFirst: CriterionResult[];
  weakest: CriterionResult;
  strongest: CriterionResult | undefined;
}

export interface LongTurnInsight {
  answer: AnswerRecord | undefined;
  metrics: AnswerMetrics | undefined;
  isShort: boolean;
  isSustained: boolean;
}

/**
 * Orders criteria by band so the report can frame next steps.
 *
 * @param criteria - Criterion results in test order.
 * @returns Sorted criteria plus the weakest and strongest entries.
 */
export function rankCriteria(criteria: CriterionResult[]): RankedCriteria {
  const sortedWeakFirst = [...criteria].sort(
    (a, b) => (a.band ?? 99) - (b.band ?? 99),
  );
  const weakest = sortedWeakFirst[0];
  const strongest: CriterionResult | undefined = [...criteria]
    .filter((criterion) => criterion.band !== null)
    .sort((a, b) => (b.band as number) - (a.band as number))[0];
  return { sortedWeakFirst, weakest, strongest };
}

/**
 * Finds the Part 2 long turn and checks whether it was short or sustained.
 *
 * @param answers - Original answer records.
 * @param metrics - Metrics for each answer.
 * @param questions - Questions of the test that was taken.
 * @returns The long turn entry and its length flags.
 */
export function getLongTurnInsight(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
  questions: Question[] = QUESTIONS,
): LongTurnInsight {
  const answerIndex = answers.findIndex(
    (answer) =>
      questions.find((item) => item.id === answer.questionId)?.part === 2,
  );
  const answer = answerIndex >= 0 ? answers[answerIndex] : undefined;
  const longTurnMetrics = answerIndex >= 0 ? metrics[answerIndex] : undefined;
  const isShort = Boolean(
    answer &&
      longTurnMetrics &&
      ((answer.source === "voice" &&
        answer.durationSec > 0 &&
        answer.durationSec < 70) ||
        longTurnMetrics.words < 90),
  );
  const isSustained = Boolean(
    answer &&
      longTurnMetrics &&
      ((answer.source === "voice" && answer.durationSec >= 80) ||
        longTurnMetrics.words >= 100),
  );
  return { answer, metrics: longTurnMetrics, isShort, isSustained };
}
