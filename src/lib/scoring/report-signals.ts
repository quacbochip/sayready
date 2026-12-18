import type { AnswerRecord } from "../types";
import { average, sum } from "./math";
import type { AnswerMetrics, GrammarError } from "./types";

export interface ReportSignals {
  totalWords: number;
  safeTotalWords: number;
  answerCount: number;
  avgLengthBand: number;
  totalFillers: number;
  fillerRate: number;
  totalMarkers: number;
  totalComplex: number;
  totalSentences: number;
  uniqueRatio: number;
  totalAdvanced: number;
  totalVague: number;
  allErrors: GrammarError[];
  allAdvancedHits: string[];
  hasVoice: boolean;
}

/**
 * Aggregates per-answer metrics into signals shared by all report sections.
 *
 * @param answers - Original answer records.
 * @param metrics - Metrics for each answer, in the same order.
 * @returns Aggregated counts, ratios, and evidence flags.
 */
export function summarizeReportSignals(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
): ReportSignals {
  const totalWords = sum(metrics.map((metric) => metric.words));
  const safeTotalWords = Math.max(1, totalWords);
  const answerCount = Math.max(1, answers.length);
  const avgLengthBand = average(metrics.map((metric) => metric.lengthBand));
  const totalFillers = sum(metrics.map((metric) => metric.fillerCount));
  const fillerRate = (totalFillers / safeTotalWords) * 100;
  const totalMarkers = sum(metrics.map((metric) => metric.markerCount));
  const totalComplex = sum(metrics.map((metric) => metric.complexCount));
  const totalSentences = sum(metrics.map((metric) => metric.sentenceCount));
  const contentTokens = metrics.flatMap((metric) => metric.contentTokens);
  const uniqueRatio =
    contentTokens.length > 0
      ? new Set(contentTokens).size / contentTokens.length
      : 0;
  const totalAdvanced = sum(metrics.map((metric) => metric.advancedCount));
  const totalVague = sum(metrics.map((metric) => metric.vagueCount));
  const allErrors = metrics.flatMap((metric) => metric.errors);
  const allAdvancedHits = Array.from(
    new Set(metrics.flatMap((metric) => metric.advancedHits)),
  );
  const hasVoice = answers.some(
    (answer) => answer.source === "voice" && answer.durationSec >= 5,
  );

  return {
    totalWords,
    safeTotalWords,
    answerCount,
    avgLengthBand,
    totalFillers,
    fillerRate,
    totalMarkers,
    totalComplex,
    totalSentences,
    uniqueRatio,
    totalAdvanced,
    totalVague,
    allErrors,
    allAdvancedHits,
    hasVoice,
  };
}
