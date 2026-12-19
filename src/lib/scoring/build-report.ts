import type { Lang } from "../i18n";
import {
  getQuestionsForMode,
  type Question,
  type TestMode,
} from "../questions";
import { bandDescriptor, cefrForBand, countWords } from "../report-utils";
import type { AnswerRecord, Report, ReportStats } from "../types";
import { analyzeAnswer } from "./answer-metrics";
import { buildAnswerFeedback } from "./answer-feedback";
import { getLongTurnInsight, rankCriteria } from "./criteria-ranking";
import { scoreCriteria } from "./criteria-scoring";
import { buildReportSummary } from "./report-summary";
import { summarizeReportSignals } from "./report-signals";
import { buildStrengths } from "./report-strengths";
import { buildTips } from "./report-tips";

/** Test details passed through the scoring pipeline. */
export interface ReportTestContext {
  testId?: string;
  testTitle?: string;
  questions?: Question[];
  lang?: Lang;
}

/**
 * Computes word count, speaking time, and average pace for a report.
 *
 * @param answers - Submitted answer records.
 * @returns Aggregate report statistics.
 */
export function computeReportStats(answers: AnswerRecord[]): ReportStats {
  const totalWords = answers.reduce(
    (total, answer) => total + countWords(answer.transcript),
    0,
  );
  const voiceAnswers = answers.filter(
    (answer) =>
      answer.source === "voice" &&
      answer.durationSec >= 3 &&
      countWords(answer.transcript) > 0,
  );
  const voiceWords = voiceAnswers.reduce(
    (total, answer) => total + countWords(answer.transcript),
    0,
  );
  const voiceTime = voiceAnswers.reduce(
    (total, answer) => total + answer.durationSec,
    0,
  );
  const speakingTimeSec = Math.round(
    answers.reduce(
      (total, answer) =>
        total + (answer.source === "voice" ? answer.durationSec : 0),
      0,
    ),
  );
  return {
    totalWords,
    speakingTimeSec,
    wpm: voiceTime > 0 ? Math.round((voiceWords / voiceTime) * 60) : null,
  };
}

/**
 * Builds a complete practice report from answer records.
 *
 * @param mode - Test mode.
 * @param answers - Submitted answer records in test order.
 * @param notice - Optional fallback notice shown with the report.
 * @param context - Optional test id, title and questions for admin-managed tests.
 * @returns Practice report with scores, narrative, tips, and answer notes.
 */
export function buildPracticeReport(
  mode: TestMode,
  answers: AnswerRecord[],
  notice?: string,
  context: ReportTestContext = {},
): Report {
  const questions = context.questions ?? getQuestionsForMode(mode);
  const metrics = answers.map((answer) => {
    const question = questions.find((item) => item.id === answer.questionId);
    return analyzeAnswer(answer, question?.part ?? 1);
  });
  const lang: Lang = context.lang ?? "en";
  const signals = summarizeReportSignals(answers, metrics);
  const { criteria, overall } = scoreCriteria(answers, metrics, signals, lang);
  const ranking = rankCriteria(criteria);
  const longTurn = getLongTurnInsight(answers, metrics, questions);
  const { headline, summary } = buildReportSummary(mode, overall, ranking, lang);
  const strengths = buildStrengths(answers, ranking, signals, longTurn, lang);
  const tips = buildTips(ranking, signals, longTurn, lang);
  const answersFeedback = buildAnswerFeedback(answers, metrics, questions, lang);

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    mode,
    source: "practice",
    overall,
    cefr: cefrForBand(overall),
    levelLabel: bandDescriptor(overall),
    headline,
    summary,
    criteria,
    strengths,
    tips,
    answers: answersFeedback,
    stats: computeReportStats(answers),
    ...(context.testId ? { testId: context.testId } : {}),
    ...(context.testTitle ? { testTitle: context.testTitle } : {}),
    ...(context.questions ? { questions } : {}),
    ...(notice ? { notice } : {}),
  };
}
