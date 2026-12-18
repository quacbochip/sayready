import { getQuestion } from "../questions";
import type { AnswerFeedback, AnswerRecord } from "../types";
import { buildAnswerNote } from "./copy";
import { UPGRADE_BY_PART } from "./copy-data";
import type { AnswerMetrics } from "./types";

/**
 * Builds per-answer feedback in the same order as the submitted answers.
 *
 * @param answers - Original answer records.
 * @param metrics - Metrics for each answer.
 * @returns Band, note, and upgrade frame for every answer.
 */
export function buildAnswerFeedback(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
): AnswerFeedback[] {
  return answers.map((answer, index) => {
    const metric = metrics[index];
    const question = getQuestion(answer.questionId);
    const part = question?.part ?? 1;
    return {
      questionId: answer.questionId,
      band: metric.answerBand,
      note: buildAnswerNote(metric, answer, part, metric.advancedHits),
      upgrade: UPGRADE_BY_PART[part],
    };
  });
}
