import { getQuestion, type TestMode } from "../questions";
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
 * @returns Practice report with scores, narrative, tips, and answer notes.
 */
export function buildPracticeReport(
  mode: TestMode,
  answers: AnswerRecord[],
  notice?: string,
): Report {
  const metrics = answers.map((answer) => {
    const question = getQuestion(answer.questionId);
    return analyzeAnswer(answer, question?.part ?? 1);
  });
  const signals = summarizeReportSignals(answers, metrics);
  const { criteria, overall } = scoreCriteria(answers, metrics, signals);
  const ranking = rankCriteria(criteria);
  const longTurn = getLongTurnInsight(answers, metrics);
  const { headline, summary } = buildReportSummary(mode, overall, ranking);
  const strengths = buildStrengths(answers, ranking, signals, longTurn);
  const tips = buildTips(ranking, signals, longTurn);
  const answersFeedback = buildAnswerFeedback(answers, metrics);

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
    ...(notice ? { notice } : {}),
  };
}
