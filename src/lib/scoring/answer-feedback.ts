import type { Lang } from "../i18n";
import { QUESTIONS, type Question } from "../questions";
import type { AnswerFeedback, AnswerRecord } from "../types";
import { buildAnswerNote } from "./copy";
import { UPGRADE_BY_PART } from "./copy-data";
import type { AnswerMetrics } from "./types";

/**
 * Builds per-answer feedback in the same order as the submitted answers.
 *
 * @param answers - Original answer records.
 * @param metrics - Metrics for each answer.
 * @param questions - Questions of the test that was taken.
 * @param lang - Feedback language; English by default.
 * @returns Band, note, and upgrade frame for every answer.
 */
export function buildAnswerFeedback(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
  questions: Question[] = QUESTIONS,
  lang: Lang = "en",
): AnswerFeedback[] {
  return answers.map((answer, index) => {
    const metric = metrics[index];
    const question = questions.find((item) => item.id === answer.questionId);
    const part = question?.part ?? 1;
    return {
      questionId: answer.questionId,
      band: metric.answerBand,
      note: buildAnswerNote(metric, answer, part, metric.advancedHits, lang),
      upgrade: UPGRADE_BY_PART[part],
    };
  });
}
