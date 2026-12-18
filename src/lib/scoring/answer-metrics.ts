import type { Part } from "../questions";
import { countWords, roundHalf } from "../report-utils";
import type { AnswerRecord } from "../types";
import {
  ADVANCED_PHRASES,
  ADVANCED_WORDS,
  ADVANCED_WORD_BAND_POINTS,
  COMPLEX_PATTERNS,
  DISCOURSE_PATTERNS,
  DIVERSITY_BAND_POINTS,
  FILLER_WORDS,
  GRAMMAR_CHECKS,
  LENGTH_BAND_POINTS,
  PART_TARGET_WORDS,
  PACE_BAND_POINTS,
  STOPWORDS,
  VAGUE_PATTERN,
} from "./constants";
import { bandFromPoints, sum, vaguePenaltyFor } from "./math";
import { countFillers, countPatterns, normalizeText } from "./text";
import type { AnswerMetrics, GrammarError } from "./types";

/**
 * Extracts measurable language and delivery signals from one answer.
 *
 * @param answer - Recorded or typed answer.
 * @param part - IELTS-style test part.
 * @returns Metrics used by the report scoring pipeline.
 */
export function analyzeAnswer(
  answer: AnswerRecord,
  part: Part,
): AnswerMetrics {
  const transcript = answer.transcript;
  const words = countWords(transcript);
  const normalized = normalizeText(transcript);
  const tokens = normalized ? normalized.split(" ") : [];

  const fillerCount = countFillers(transcript);
  const fillerRate = words > 0 ? (fillerCount / words) * 100 : 0;
  const fillerPenalty =
    fillerRate <= 0.8 ? 0 : fillerRate <= 2.5 ? 0.3 : fillerRate <= 5 ? 0.7 : 1.2;

  const markerCount = countPatterns(transcript, DISCOURSE_PATTERNS);
  const complexCount = countPatterns(transcript, COMPLEX_PATTERNS);

  const rawSegments = transcript
    .split(/[.!?]+/)
    .map((segment) => segment.trim())
    .filter((segment) => countWords(segment) > 0);
  const terminators = transcript.match(/[.!?]/g)?.length ?? 0;
  const sentenceCount =
    terminators > 0
      ? Math.max(1, rawSegments.length)
      : Math.max(1, Math.round(words / 14));

  const contentTokens = tokens.filter(
    (token) => !STOPWORDS.has(token) && !FILLER_WORDS.has(token),
  );
  const uniqueRatio =
    contentTokens.length > 0
      ? new Set(contentTokens).size / contentTokens.length
      : 0;

  const advancedCountMap = new Map<
    string,
    { display: string; count: number }
  >();
  for (const token of tokens) {
    if (ADVANCED_WORDS.has(token)) {
      const existing = advancedCountMap.get(token);
      if (existing) existing.count += 1;
      else advancedCountMap.set(token, { display: token, count: 1 });
    }
  }
  const padded = ` ${normalized} `;
  for (const { phrase, display } of ADVANCED_PHRASES) {
    const needle = ` ${phrase} `;
    let position = padded.indexOf(needle);
    let count = 0;
    while (position !== -1) {
      count += 1;
      position = padded.indexOf(needle, position + needle.length);
    }
    if (count > 0) {
      const existing = advancedCountMap.get(phrase);
      if (existing) existing.count += count;
      else advancedCountMap.set(phrase, { display, count });
    }
  }
  const advancedCount = sum(
    Array.from(advancedCountMap.values()).map((item) => item.count),
  );
  const advancedHits = Array.from(advancedCountMap.values())
    .sort((a, b) => b.count - a.count)
    .map((item) => item.display);

  const vagueCount = transcript.match(VAGUE_PATTERN)?.length ?? 0;

  const errors: GrammarError[] = [];
  for (const check of GRAMMAR_CHECKS) {
    const match = transcript.match(check.re);
    if (match) {
      errors.push({ said: match[0].trim(), fix: check.fix });
    }
  }

  const target = PART_TARGET_WORDS[part];
  const lengthRatio = words / target;
  const lengthBand = bandFromPoints(lengthRatio, LENGTH_BAND_POINTS);

  let paceBand: number | null = null;
  if (answer.source === "voice" && answer.durationSec >= 5 && words > 0) {
    const wpm = (words / answer.durationSec) * 60;
    paceBand = bandFromPoints(wpm, PACE_BAND_POINTS);
  }

  const diversityBand = bandFromPoints(uniqueRatio, DIVERSITY_BAND_POINTS);
  const advancedPer100 = words > 0 ? (advancedCount / words) * 100 : 0;
  const advancedBand = bandFromPoints(
    advancedPer100,
    ADVANCED_WORD_BAND_POINTS,
  );
  const vaguePer100 = words > 0 ? (vagueCount / words) * 100 : 0;
  const vaguePenalty = vaguePenaltyFor(vaguePer100);
  let vocabBand =
    0.34 * diversityBand + 0.46 * advancedBand + 0.2 * lengthBand - vaguePenalty;
  vocabBand = Math.min(vocabBand, lengthBand + 1.3);
  if (words < 20) vocabBand = Math.min(vocabBand, 3.0);

  const paceForBand = paceBand ?? 5.8;
  let answerBand =
    0.5 * lengthBand +
    0.22 * paceForBand +
    0.28 * vocabBand -
    fillerPenalty -
    Math.min(1.4, errors.length * 0.35);
  if (words < 5) answerBand = Math.min(answerBand, 2.0);
  if (
    part === 2 &&
    answer.source === "voice" &&
    answer.durationSec > 0 &&
    answer.durationSec < 45
  ) {
    answerBand = Math.min(answerBand, 4.0);
  }

  return {
    words,
    fillerCount,
    fillerPenalty,
    markerCount,
    complexCount,
    sentenceCount,
    contentTokens,
    advancedCount,
    advancedHits,
    vagueCount,
    errors,
    paceBand,
    lengthBand,
    answerBand: Math.max(0.5, roundHalf(answerBand)),
  };
}
