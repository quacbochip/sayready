import { describe, expect, test } from "bun:test";

import { getQuestionsForMode } from "@/lib/questions";
import { averageBand, countWords, roundHalf } from "@/lib/report-utils";
import { buildPracticeReport, computeReportStats } from "@/lib/scoring";
import { analyzeAnswer } from "@/lib/scoring/answer-metrics";
import { bandFromPoints } from "@/lib/scoring/math";
import type { AnswerRecord, CriterionKey } from "@/lib/types";

const STRONG_TEXT =
  "I usually spend my weekend cooking and going for a long walk in the park. I find cooking really relaxing because I can try new recipes from different countries. For example, last Sunday I made a simple pasta dish for my family, and it was delicious. Walking also helps me clear my head after a busy week.";

const WEAK_ANSWERS: AnswerRecord[] = [
  { questionId: "p1-relax", transcript: "I sleep.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
  { questionId: "p2-skill", transcript: "I learn swimming.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
  { questionId: "p3-internet", transcript: "It is good.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
];

const SPOKEN_STRONG: AnswerRecord[] = [
  { questionId: "p1-relax", transcript: STRONG_TEXT, durationSec: 35, source: "voice", stt: "deepgram", confidence: 0.95 },
  { questionId: "p2-skill", transcript: `${STRONG_TEXT} ${STRONG_TEXT}`, durationSec: 110, source: "voice", stt: "deepgram", confidence: 0.95 },
  { questionId: "p3-internet", transcript: STRONG_TEXT, durationSec: 40, source: "voice", stt: "deepgram", confidence: 0.95 },
];

const TYPED_STRONG: AnswerRecord[] = SPOKEN_STRONG.map((answer) => ({
  ...answer,
  source: "typed",
  stt: "typed",
  durationSec: 0,
  confidence: null,
}));

const KEYS: CriterionKey[] = ["fluency", "vocabulary", "grammar", "pronunciation"];

function reportFor(answers: AnswerRecord[], mode: "quick" | "full" = "quick") {
  return buildPracticeReport(mode, answers, undefined, {
    testId: "default",
    testTitle: "Everyday life, skills and learning",
    questions: getQuestionsForMode(mode),
    lang: "en",
  });
}

function bandOf(report: ReturnType<typeof reportFor>, key: CriterionKey): number | null {
  return report.criteria.find((criterion) => criterion.key === key)?.band ?? null;
}

describe("local practice scorer", () => {
  test("keeps fixed criterion order, half bands and answer order", () => {
    for (const answers of [WEAK_ANSWERS, SPOKEN_STRONG]) {
      const report = reportFor(answers);
      expect(report.source).toBe("practice");
      expect(report.criteria.map((criterion) => criterion.key)).toEqual(KEYS);
      expect(report.answers.map((answer) => answer.questionId)).toEqual(
        answers.map((answer) => answer.questionId),
      );
      for (const criterion of report.criteria) {
        if (criterion.band !== null) {
          expect(criterion.band).toBeGreaterThanOrEqual(0);
          expect(criterion.band).toBeLessThanOrEqual(9);
          expect(roundHalf(criterion.band)).toBe(criterion.band);
        }
      }
      for (const answer of report.answers) {
        expect(answer.band).toBeGreaterThanOrEqual(0.5);
        expect(answer.band).toBeLessThanOrEqual(9);
        expect(roundHalf(answer.band)).toBe(answer.band);
      }
      expect(roundHalf(report.overall)).toBe(report.overall);
    }
  });

  test("typed-only answers get no pronunciation band", () => {
    const report = reportFor(WEAK_ANSWERS);
    expect(bandOf(report, "pronunciation")).toBeNull();
    expect(report.answers.every((answer) => answer.pronunciation === undefined)).toBe(true);
    expect(report.answers.every((answer) => answer.drill === undefined)).toBe(true);
    // Overall averages the three assessed criteria only.
    expect(report.overall).toBe(
      averageBand(KEYS.filter((key) => key !== "pronunciation").map((key) => bandOf(report, key))),
    );
  });

  test("short voice answers under 5 seconds get no pronunciation band", () => {
    const shortVoice: AnswerRecord[] = SPOKEN_STRONG.map((answer) => ({
      ...answer,
      durationSec: 4,
    }));
    const report = reportFor(shortVoice);
    expect(bandOf(report, "pronunciation")).toBeNull();
    expect(report.overall).toBe(
      averageBand(KEYS.filter((key) => key !== "pronunciation").map((key) => bandOf(report, key))),
    );
  });

  test("voice answers of 5 seconds or more get an estimated pronunciation band", () => {
    const report = reportFor(SPOKEN_STRONG);
    expect(bandOf(report, "pronunciation")).not.toBeNull();
    expect(report.answers[0].pronunciation?.estimated).toBe(true);
  });

  test("very short answers score low", () => {
    const report = reportFor(WEAK_ANSWERS);
    expect(report.overall).toBeLessThanOrEqual(3.5);
    expect(bandOf(report, "fluency") ?? 9).toBeLessThanOrEqual(3);
    expect(bandOf(report, "vocabulary") ?? 9).toBeLessThanOrEqual(3);
    expect(bandOf(report, "grammar") ?? 9).toBeLessThanOrEqual(3);
    for (const answer of report.answers) {
      expect(answer.band).toBeLessThanOrEqual(2.5);
    }
  });

  test("stronger language scores higher than weak language", () => {
    const weak = reportFor(WEAK_ANSWERS);
    const strong = reportFor(TYPED_STRONG);
    expect(strong.overall).toBeGreaterThan(weak.overall);
    expect(bandOf(strong, "fluency") as number).toBeGreaterThan(bandOf(weak, "fluency") as number);
    expect(bandOf(strong, "vocabulary") as number).toBeGreaterThan(bandOf(weak, "vocabulary") as number);
    expect(bandOf(strong, "grammar") as number).toBeGreaterThan(bandOf(weak, "grammar") as number);
  });

  test("lower ASR confidence lowers only the pronunciation band", () => {
    const low = SPOKEN_STRONG.map((answer) => ({ ...answer, confidence: 0.62 }));
    const highReport = reportFor(SPOKEN_STRONG);
    const lowReport = reportFor(low);
    expect(bandOf(lowReport, "pronunciation") as number).toBeLessThan(
      bandOf(highReport, "pronunciation") as number,
    );
    expect(bandOf(lowReport, "fluency")).toBe(bandOf(highReport, "fluency"));
    expect(bandOf(lowReport, "vocabulary")).toBe(bandOf(highReport, "vocabulary"));
    expect(bandOf(lowReport, "grammar")).toBe(bandOf(highReport, "grammar"));
  });

  test("filler words lower the answer band", () => {
    const fillerText =
      "Um I usually spend my weekend cooking and going for a long walk in the park. You know I find cooking really relaxing because I can try new recipes from different countries. Um for example, last Sunday I made a simple pasta dish for my family, and it was delicious. Actually walking also helps me clear my head after a busy week.";
    const clean = analyzeAnswer(
      { questionId: "p1-relax", transcript: STRONG_TEXT, durationSec: 35, source: "voice", stt: "deepgram", confidence: 0.95 },
      1,
    );
    const fillers = analyzeAnswer(
      { questionId: "p1-relax", transcript: fillerText, durationSec: 35, source: "voice", stt: "deepgram", confidence: 0.95 },
      1,
    );
    expect(clean.fillerCount).toBe(0);
    expect(fillers.fillerCount).toBeGreaterThanOrEqual(3);
    expect(fillers.fillerPenalty).toBeGreaterThan(0);
    expect(fillers.answerBand).toBeLessThan(clean.answerBand);
  });

  test("short Part 2 voice answer is capped at band 4.0", () => {
    const metric = analyzeAnswer(
      { questionId: "p2-skill", transcript: STRONG_TEXT, durationSec: 30, source: "voice", stt: "deepgram", confidence: 0.95 },
      2,
    );
    expect(metric.answerBand).toBeLessThanOrEqual(4);
  });

  test("grammar patterns become errors and local highlights", () => {
    const metric = analyzeAnswer(
      { questionId: "p1-relax", transcript: "I am agree with this idea. I have 20 years old.", durationSec: 0, source: "typed", stt: "typed" },
      1,
    );
    expect(metric.errors.some((error) => /i am agree/i.test(error.said))).toBe(true);
    expect(metric.errors.some((error) => /20 years old/i.test(error.said))).toBe(true);

    const answers: AnswerRecord[] = [
      { questionId: "p1-relax", transcript: "I am agree with this idea.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
      { questionId: "p2-skill", transcript: "I learned swimming last year.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
      { questionId: "p3-internet", transcript: "The internet helps people learn.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
    ];
    const report = reportFor(answers);
    expect(report.answers[0].highlights?.[0]).toEqual({
      said: "I am agree",
      better: "I agree",
      kind: "grammar",
    });
  });

  test("report stats use voice timing only", () => {
    const typedStats = computeReportStats(WEAK_ANSWERS);
    expect(typedStats.totalWords).toBe(
      WEAK_ANSWERS.reduce((sum, answer) => sum + countWords(answer.transcript), 0),
    );
    expect(typedStats.speakingTimeSec).toBe(0);
    expect(typedStats.wpm).toBeNull();

    const voiceStats = computeReportStats(SPOKEN_STRONG);
    const words = SPOKEN_STRONG.reduce((sum, answer) => sum + countWords(answer.transcript), 0);
    expect(voiceStats.totalWords).toBe(words);
    expect(voiceStats.speakingTimeSec).toBe(185);
    expect(voiceStats.wpm).toBe(Math.round((words / 185) * 60));
  });

  test("band math rounds and clamps as expected", () => {
    expect(roundHalf(6.25)).toBe(6.5);
    expect(roundHalf(9.9)).toBe(9);
    expect(roundHalf(-2)).toBe(0);
    expect(averageBand([6, 7, null])).toBe(6.5);
    expect(averageBand([null])).toBe(0);
    expect(bandFromPoints(-5, [[0, 2], [10, 8]])).toBe(2);
    expect(bandFromPoints(5, [[0, 2], [10, 8]])).toBe(5);
    expect(bandFromPoints(99, [[0, 2], [10, 8]])).toBe(8);
  });

  test("context and notice are carried into the local report", () => {
    const report = buildPracticeReport("quick", WEAK_ANSWERS, "Local notice.", {
      testId: "default",
      testTitle: "Everyday life, skills and learning",
      questions: getQuestionsForMode("quick"),
      lang: "vi",
    });
    expect(report.testId).toBe("default");
    expect(report.testTitle).toBe("Everyday life, skills and learning");
    expect(report.questions?.length).toBe(3);
    expect(report.notice).toBe("Local notice.");
    expect(report.source).toBe("practice");
  });
});
