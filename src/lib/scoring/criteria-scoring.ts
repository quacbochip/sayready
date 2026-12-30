import type { Lang } from "../i18n";
import {
  CRITERIA,
  averageBand,
  roundHalf,
} from "../report-utils";
import type { AnswerRecord, CriterionKey, CriterionResult } from "../types";
import {
  ADVANCED_WORD_BAND_POINTS,
  COHESION_BAND_POINTS,
  CONFIDENCE_BAND_POINTS,
  DIVERSITY_BAND_POINTS,
} from "./constants";
import { getCopy } from "./copy";
import { criterionEvidence } from "./evidence";
import { average, bandFromPoints, sum, vaguePenaltyFor } from "./math";
import type { ReportSignals } from "./report-signals";
import type { AnswerMetrics } from "./types";

export interface CriterionScores {
  criteria: CriterionResult[];
  overall: number;
}

/**
 * Calculates the four criterion bands and the overall practice band.
 *
 * @param answers - Original answer records.
 * @param metrics - Metrics for each answer.
 * @param signals - Aggregated report signals.
 * @returns Criterion results with copy and the rounded overall band.
 */
export function scoreCriteria(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
  signals: ReportSignals,
  lang: Lang = "en",
): CriterionScores {
  const {
    totalWords,
    safeTotalWords,
    answerCount,
    avgLengthBand,
    fillerRate,
    totalMarkers,
    totalComplex,
    totalSentences,
    uniqueRatio,
    totalAdvanced,
    totalVague,
    allErrors,
  } = signals;

  // Fluency & coherence.
  const paceBands = metrics
    .filter((metric) => metric.paceBand !== null)
    .map((metric) => metric.paceBand as number);
  const paceBand = paceBands.length > 0 ? average(paceBands) : 6.0;
  const fillerPenalty =
    fillerRate <= 0.5
      ? 0
      : fillerRate <= 2
        ? 0.25
        : fillerRate <= 4
          ? 0.6
          : fillerRate <= 7
            ? 1.0
            : 1.6;
  const cohesionBand = bandFromPoints(
    totalMarkers / answerCount,
    COHESION_BAND_POINTS,
  );
  const allTyped =
    answers.length > 0 && answers.every((answer) => answer.source === "typed");
  // Typed answers have no hesitation or pace data, so written Fluency uses
  // only length and cohesion, with a 6.5 cap. It stays a typing-based estimate.
  let fluency = allTyped
    ? 0.65 * avgLengthBand + 0.35 * cohesionBand - fillerPenalty
    : 0.55 * avgLengthBand +
      0.25 * paceBand +
      0.2 * cohesionBand -
      fillerPenalty;
  if (allTyped) fluency = Math.min(fluency, 6.5);
  if (totalWords < 20) fluency = Math.min(fluency, 3.0);
  if (totalWords < 45) fluency = Math.min(fluency, 4.5);
  if (totalWords < 80) fluency = Math.min(fluency, 5.5);

  // Lexical resource.
  const diversityBand = bandFromPoints(uniqueRatio, DIVERSITY_BAND_POINTS);
  const advancedPer100 = (totalAdvanced / safeTotalWords) * 100;
  const advancedBand = bandFromPoints(
    advancedPer100,
    ADVANCED_WORD_BAND_POINTS,
  );
  const vaguePer100 = (totalVague / safeTotalWords) * 100;
  const vaguePenalty = vaguePenaltyFor(vaguePer100);
  let vocabulary =
    0.34 * diversityBand +
    0.46 * advancedBand +
    0.2 * avgLengthBand -
    vaguePenalty;
  vocabulary = Math.min(vocabulary, avgLengthBand + 1.3);
  if (totalWords < 20) vocabulary = Math.min(vocabulary, 3.0);
  if (totalWords < 45) vocabulary = Math.min(vocabulary, 4.5);

  // Grammatical range & accuracy.
  const complexPerSentence = totalComplex / Math.max(1, totalSentences);
  const avgSentenceLength = totalWords / Math.max(1, totalSentences);
  const complexityBand =
    4.5 +
    2.7 * Math.min(1, complexPerSentence) +
    1.0 * Math.min(1, Math.max(0, (avgSentenceLength - 7) / 13));
  const errorRate = (allErrors.length / safeTotalWords) * 100;
  const accuracyBand = 7.5 - Math.min(3.2, errorRate * 0.9);
  let grammar = 0.6 * complexityBand + 0.4 * accuracyBand;
  grammar = Math.min(grammar, avgLengthBand + 1.0);
  if (totalWords < 20) grammar = Math.min(grammar, 3.0);
  if (totalWords < 45) grammar = Math.min(grammar, 4.5);

  // Pronunciation & delivery.
  let pronunciation: number | null = null;
  const voiceIndices = answers
    .map((answer, index) => ({ answer, index }))
    .filter(
      ({ answer, index }) =>
        answer.source === "voice" &&
        answer.durationSec >= 5 &&
        metrics[index].words > 0,
    );
  if (voiceIndices.length > 0) {
    const voiceMetrics = voiceIndices.map(({ index }) => metrics[index]);
    const voicePace = average(
      voiceMetrics.map((metric) => metric.paceBand ?? 4.0),
    );
    const voiceWords = sum(voiceMetrics.map((metric) => metric.words));
    const voiceFillers = sum(
      voiceMetrics.map((metric) => metric.fillerCount),
    );
    const voiceFillerRate =
      voiceWords > 0 ? (voiceFillers / voiceWords) * 100 : 0;
    const deliveryBand = 8 - Math.min(2.5, voiceFillerRate * 0.45);
    const confMetrics = voiceIndices.filter(
      ({ answer }) =>
        typeof answer.confidence === "number" &&
        Number.isFinite(answer.confidence),
    );
    let score: number;
    if (confMetrics.length > 0) {
      const confidence = average(
        confMetrics.map(({ answer }) => answer.confidence as number),
      );
      const confBand = bandFromPoints(confidence, CONFIDENCE_BAND_POINTS);
      score = 0.55 * confBand + 0.28 * voicePace + 0.17 * deliveryBand;
    } else {
      const flow = average(voiceMetrics.map((metric) => metric.lengthBand));
      score =
        0.55 * voicePace + 0.27 * deliveryBand + 0.18 * Math.min(7.5, flow);
    }
    if (voicePace < 4.2) score = Math.min(score, 5.5);
    if (voiceWords < 15) score = Math.min(score, 4.5);
    pronunciation = score;
  }

  const rawBands: Record<CriterionKey, number | null> = {
    fluency: roundHalf(fluency),
    vocabulary: roundHalf(vocabulary),
    grammar: roundHalf(grammar),
    pronunciation: pronunciation === null ? null : roundHalf(pronunciation),
  };

  const criteria: CriterionResult[] = CRITERIA.map((criterion) => {
    const band = rawBands[criterion.key];
    const copy = getCopy(criterion.key, band, lang);
    const evidence = criterionEvidence(
      criterion.key,
      band,
      answers,
      metrics,
      lang,
    );
    return {
      key: criterion.key,
      label: criterion.label,
      band,
      summary: evidence?.summary ?? copy.summary,
      tip: evidence?.tip ?? copy.tip,
    };
  });

  const overall = averageBand(criteria.map((criterion) => criterion.band));
  return { criteria, overall };
}
