import "server-only";

import type { TestMode } from "@/lib/questions";
import {
  CRITERIA,
  averageBand,
  bandDescriptor,
  cefrForBand,
  roundHalf,
} from "@/lib/report-utils";
import { computeReportStats } from "@/lib/scoring";
import { FILLER_WORDS, STOPWORDS } from "@/lib/scoring/constants";
import type {
  AnswerFeedback,
  AnswerRecord,
  CriterionKey,
  CriterionResult,
  InlineHighlight,
  PronunciationNote,
  Report,
  Tip,
} from "@/lib/types";

import { asString, isRecord, limitText } from "./guards";

/** Exact placeholder values that some AI replies use in place of real text. */
const PLACEHOLDER_TEXT_PATTERN = /^(?:n\/?a|not applicable|không áp dụng|none|—|-)$/i;

/** Praise words that only fit a band of 8.0 or higher. Matches the prompt rule. */
const HIGH_BAND_PRAISE_PATTERN =
  /\b(?:flawless|perfect|outstanding|native[- ]like|rich)\b/i;
const HIGH_BAND_PRAISE_MIN_BAND = 8;

/** Grammar tense names such as "present perfect" are not praise. */
const PERFECT_TENSE_PATTERN =
  /\b(?:(?:present|past|future)\s+perfect(?:\s+continuous)?|perfect\s+(?:tense|continuous|aspect))\b/gi;

/** True when text uses praise that the given band does not support. */
function hasInflatedPraise(text: string, band: number | null): boolean {
  if (band === null || band >= HIGH_BAND_PRAISE_MIN_BAND) return false;
  const plain = text.replace(PERFECT_TENSE_PATTERN, " ");
  return HIGH_BAND_PRAISE_PATTERN.test(plain);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** True when the text quotes or names a real word from the candidate. */
function hasTranscriptEvidence(text: string, answers: AnswerRecord[]): boolean {
  const transcripts = answers.map((answer) => answer.transcript).join(" ");
  if (!transcripts.trim()) return true;
  const lowerText = text.toLowerCase();
  const lowerTranscripts = transcripts.toLowerCase();
  for (const match of lowerText.matchAll(/["“]([^"”]{3,})["”]/g)) {
    if (lowerTranscripts.includes(match[1].trim())) return true;
  }
  const tokens = transcripts.toLowerCase().match(/[a-z][a-z'-]{3,}/g) ?? [];
  for (const token of new Set(tokens)) {
    if (STOPWORDS.has(token) || FILLER_WORDS.has(token)) continue;
    if (new RegExp(`\\b${escapeRegExp(token)}\\b`).test(lowerText)) return true;
  }
  return false;
}

/** True when a tip asks for something the candidate already did. */
function contradictsTranscript(text: string, answers: AnswerRecord[]): boolean {
  const transcript = answers
    .map((answer) => answer.transcript)
    .join(" ")
    .toLowerCase();
  if (
    /\b(signpost|signposting|linking words?|linkers?|discourse markers?)\b/i.test(
      text,
    ) &&
    /\b(for example|for instance|because|however|although|on the other hand|in addition|firstly|secondly|finally)\b/.test(
      transcript,
    )
  ) {
    return true;
  }
  if (
    /\bexamples?\b/i.test(text) &&
    /\b(for example|for instance|such as)\b/.test(transcript)
  ) {
    return true;
  }
  return false;
}

/** Reads a short AI text field and drops bare placeholder text such as "N/A". */
function cleanText(value: unknown, max: number): string {
  const text = limitText(asString(value), max);
  return PLACEHOLDER_TEXT_PATTERN.test(text.trim()) ? "" : text;
}

function localCriterion(local: Report, key: CriterionKey): CriterionResult {
  const found = local.criteria.find((criterion) => criterion.key === key);
  if (found) return found;
  return {
    key,
    label: CRITERIA.find((criterion) => criterion.key === key)?.label ?? key,
    band: 5,
    summary: "",
    tip: "",
  };
}

function normalizeCriteria(
  rawCriteria: unknown[],
  local: Report,
  hasSpoken: boolean,
  allTyped: boolean,
  answers: AnswerRecord[],
): CriterionResult[] {
  const fallbackCriterion = localCriterion(local, "pronunciation");

  return CRITERIA.map((criterion) => {
    const found = rawCriteria.find(
      (entry) => isRecord(entry) && entry.key === criterion.key,
    );
    const fallback = localCriterion(local, criterion.key);
    if (!isRecord(found)) {
      return fallback;
    }
    const rawBand = found.band;
    let band: number | null;
    if (criterion.key === "pronunciation") {
      if (!hasSpoken) {
        band = null;
      } else if (typeof rawBand === "number" && Number.isFinite(rawBand)) {
        band = roundHalf(rawBand);
      } else {
        band = fallbackCriterion.band ?? fallback.band;
      }
    } else {
      if (typeof rawBand !== "number" || !Number.isFinite(rawBand)) {
        throw new Error(`AI assessment had an invalid ${criterion.key} band.`);
      }
      band = roundHalf(rawBand);
      // Typed answers show no spoken fluency. Keep the written score honest.
      if (allTyped && criterion.key === "fluency" && band > 6.5) band = 6.5;
    }
    const aiSummary = cleanText(found.summary, 400);
    const aiTip = cleanText(found.tip, 400);
    // Not-assessed pronunciation has no transcript word to quote.
    const needsEvidence = !(
      criterion.key === "pronunciation" && band === null
    );
    const summaryOk =
      Boolean(aiSummary) &&
      !hasInflatedPraise(aiSummary, band) &&
      !contradictsTranscript(aiSummary, answers) &&
      (!needsEvidence || hasTranscriptEvidence(aiSummary, answers));
    const tipOk =
      Boolean(aiTip) &&
      !hasInflatedPraise(aiTip, band) &&
      !contradictsTranscript(aiTip, answers) &&
      (!needsEvidence || hasTranscriptEvidence(aiTip, answers));
    return {
      key: criterion.key,
      label: criterion.label,
      band,
      summary: summaryOk ? aiSummary : fallback.summary,
      tip: tipOk ? aiTip : fallback.tip,
    };
  });
}

function normalizeStrengths(
  rawStrengths: unknown[],
  localStrengths: string[],
  overall: number,
): string[] {
  const strengths: string[] = [];
  for (const item of rawStrengths) {
    const text = cleanText(item, 300);
    if (hasInflatedPraise(text, overall)) continue;
    if (text && !strengths.includes(text)) strengths.push(text);
    if (strengths.length === 4) break;
  }
  for (const fallback of localStrengths) {
    if (strengths.length >= 2) break;
    if (!strengths.includes(fallback)) strengths.push(fallback);
  }
  return strengths.slice(0, 4);
}

const PRONUNCIATION_TIP_PATTERN =
  /\b(pronunciation|intonation)\b|phát âm|ngữ điệu|âm cuối|final sound/i;

const PLACEHOLDER_DRILL_PATTERN = /\bnot applicable\b|^n\/?a\b|không áp dụng/i;

function isPronunciationTip(tip: Tip): boolean {
  return PRONUNCIATION_TIP_PATTERN.test(
    `${tip.title} ${tip.detail} ${tip.drill}`,
  );
}

function normalizeTips(
  rawTips: unknown[],
  localTips: Tip[],
  hasPronunciation: boolean,
  overall: number,
): Tip[] {
  const localTipByTitle = new Map(
    localTips.map((tip) => [tip.title.toLowerCase(), tip]),
  );
  const tips: Tip[] = [];
  const seenTitles = new Set<string>();

  for (const item of rawTips) {
    if (!isRecord(item)) continue;
    const title = cleanText(item.title, 80);
    const detail = cleanText(item.detail, 500);
    const drill = cleanText(item.drill, 400);
    if (!title || !detail || !drill) continue;
    const key = title.toLowerCase();
    if (seenTitles.has(key)) continue;
    if (hasInflatedPraise(`${title} ${detail} ${drill}`, overall)) continue;
    // Keep the practice frames from the local tip bank when titles match.
    const fallback = localTipByTitle.get(key);
    const tip: Tip = {
      title,
      detail,
      drill: fallback?.drill ?? drill,
    };
    if (!hasPronunciation && isPronunciationTip(tip)) continue;
    tips.push(tip);
    seenTitles.add(key);
    if (tips.length === 3) break;
  }

  for (const fallback of localTips) {
    if (tips.length >= 3) break;
    const key = fallback.title.toLowerCase();
    if (seenTitles.has(key)) continue;
    if (!hasPronunciation && isPronunciationTip(fallback)) continue;
    tips.push(fallback);
    seenTitles.add(key);
  }

  return tips.slice(0, 3);
}

function normalizeHighlights(
  raw: unknown,
  transcript: string,
  fallback: InlineHighlight[],
): InlineHighlight[] {
  if (!Array.isArray(raw)) return fallback;
  const lower = transcript.toLowerCase();
  const chosen: { start: number; end: number; highlight: InlineHighlight }[] =
    [];
  for (const item of raw) {
    if (chosen.length >= 3) break;
    if (!isRecord(item)) continue;
    const said = asString(item.said);
    const better = cleanText(item.better, 80);
    const gloss = cleanText(item.gloss, 80);
    if (!said || !better) continue;
    const start = lower.indexOf(said.toLowerCase());
    if (start === -1) continue;
    const end = start + said.length;
    if (chosen.some((other) => start < other.end && end > other.start)) {
      continue;
    }
    const kind =
      fallback.find((entry) => entry.kind === "grammar" && entry.said.toLowerCase() === said.toLowerCase())?.kind ??
      "vocab";
    chosen.push({
      start,
      end,
      highlight: {
        said: transcript.slice(start, end),
        better,
        ...(gloss ? { gloss } : {}),
        kind,
      },
    });
  }
  return chosen.length > 0
    ? chosen.map((entry) => entry.highlight)
    : fallback;
}

function normalizePronunciation(
  raw: unknown,
  answer: AnswerRecord,
  fallback: PronunciationNote | undefined,
): PronunciationNote | undefined {
  if (answer.source !== "voice") return undefined;
  if (!isRecord(raw)) return fallback;
  const word = cleanText(raw.word, 40);
  const sound = cleanText(raw.sound, 24);
  const note = cleanText(raw.note, 300);
  if (!word || !sound || !note) return fallback;
  return { word, sound, note, estimated: true };
}

function normalizeAnswerFeedback(
  rawAnswers: unknown[],
  answers: AnswerRecord[],
  local: Report,
): AnswerFeedback[] {
  const localFeedbackByQuestion = new Map(
    local.answers.map((feedback) => [feedback.questionId, feedback]),
  );

  return answers.map((answer) => {
    const fallback: AnswerFeedback = localFeedbackByQuestion.get(
      answer.questionId,
    ) ?? {
      questionId: answer.questionId,
      band: 5,
      note: "Give a clear answer with a reason and an example.",
    };
    const found = rawAnswers.find(
      (entry) => isRecord(entry) && entry.questionId === answer.questionId,
    );
    if (!isRecord(found)) return fallback;
    const band =
      typeof found.band === "number" && Number.isFinite(found.band)
        ? Math.max(0.5, roundHalf(found.band))
        : fallback.band;
    const aiNote = cleanText(found.note, 400);
    const note =
      aiNote && !hasInflatedPraise(aiNote, band) ? aiNote : fallback.note;
    const upgrade = cleanText(found.upgrade, 300);
    const highlights = normalizeHighlights(
      found.highlights,
      answer.transcript,
      fallback.highlights ?? [],
    );
    const pronunciation = normalizePronunciation(
      found.pronunciation,
      answer,
      fallback.pronunciation,
    );
    const rawDrill = cleanText(found.drill, 240);
    const drill =
      answer.source === "voice"
        ? rawDrill && !PLACEHOLDER_DRILL_PATTERN.test(rawDrill)
          ? rawDrill
          : fallback.drill
        : undefined;
    return {
      questionId: answer.questionId,
      band,
      note,
      ...(upgrade ? { upgrade } : {}),
      ...(highlights.length > 0 ? { highlights } : {}),
      ...(pronunciation ? { pronunciation } : {}),
      ...(drill ? { drill } : {}),
    };
  });
}

/**
 * Converts raw AI output into a validated report.
 * Missing or invalid optional fields fall back to the local practice report.
 */
export function normalizeAiReport(
  raw: unknown,
  mode: TestMode,
  answers: AnswerRecord[],
  local: Report,
): Report {
  if (!isRecord(raw)) throw new Error("AI assessment was not an object.");
  const rawCriteria = Array.isArray(raw.criteria) ? raw.criteria : [];
  if (rawCriteria.length === 0) throw new Error("AI assessment had no criteria.");

  const hasSpoken = answers.some(
    (answer) => answer.source === "voice" && answer.durationSec >= 5,
  );
  const allTyped =
    answers.length > 0 && answers.every((answer) => answer.source === "typed");
  const criteria = normalizeCriteria(
    rawCriteria,
    local,
    hasSpoken,
    allTyped,
    answers,
  );
  const overall = averageBand(criteria.map((criterion) => criterion.band));
  const strengths = normalizeStrengths(
    Array.isArray(raw.strengths) ? raw.strengths : [],
    local.strengths,
    overall,
  );
  const hasPronunciation = criteria.some(
    (criterion) => criterion.key === "pronunciation" && criterion.band !== null,
  );
  const tips = normalizeTips(
    Array.isArray(raw.tips) ? raw.tips : [],
    local.tips,
    hasPronunciation,
    overall,
  );
  const answerFeedback = normalizeAnswerFeedback(
    Array.isArray(raw.answers) ? raw.answers : [],
    answers,
    local,
  );

  const aiHeadline = cleanText(raw.headline, 120);
  const aiSummary = cleanText(raw.summary, 1200);
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    mode,
    source: "ai",
    overall,
    cefr: cefrForBand(overall),
    levelLabel: bandDescriptor(overall),
    headline:
      aiHeadline && !hasInflatedPraise(aiHeadline, overall)
        ? aiHeadline
        : local.headline,
    summary:
      aiSummary && !hasInflatedPraise(aiSummary, overall)
        ? aiSummary
        : local.summary,
    criteria,
    strengths,
    tips,
    answers: answerFeedback,
    stats: computeReportStats(answers),
    ...(local.testId ? { testId: local.testId } : {}),
    ...(local.testTitle ? { testTitle: local.testTitle } : {}),
    ...(local.questions ? { questions: local.questions } : {}),
  };
}
