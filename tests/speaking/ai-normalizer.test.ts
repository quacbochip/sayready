import { describe, expect, mock, test } from "bun:test";

import { getQuestionsForMode } from "@/lib/questions";
import { averageBand } from "@/lib/report-utils";
import { buildPracticeReport } from "@/lib/scoring";
import type { AnswerRecord, CriterionKey, Report } from "@/lib/types";

// The AI modules import "server-only", which throws outside a server bundle.
// Mock that marker before loading them. No network or AI call is made.
mock.module("server-only", () => ({}));
const { normalizeAiReport } = await import("@/lib/ai/assessment-normalizer");
const { buildPayload } = await import("@/lib/ai/assessment-prompt");

const SPOKEN_ANSWERS: AnswerRecord[] = [
  {
    questionId: "p1-relax",
    transcript: "I usually go for a walk and cook dinner at the weekend.",
    durationSec: 12,
    source: "voice",
    stt: "deepgram",
    confidence: 0.92,
  },
  {
    questionId: "p2-skill",
    transcript:
      "I learned to swim last year because I wanted to join a race. It was hard at first and I used um a lot, but now I can swim slowly.",
    durationSec: 65,
    source: "voice",
    stt: "deepgram",
    confidence: 0.88,
  },
  {
    questionId: "p3-internet",
    transcript:
      "The internet helps people learn practical skills with videos and clear steps.",
    durationSec: 14,
    source: "voice",
    stt: "deepgram",
    confidence: 0.9,
  },
];

const TYPED_ANSWERS: AnswerRecord[] = SPOKEN_ANSWERS.map((answer) => ({
  ...answer,
  source: "typed",
  stt: "typed",
  durationSec: 0,
  confidence: null,
}));

const KEYS: CriterionKey[] = ["fluency", "vocabulary", "grammar", "pronunciation"];

interface RawCriterion {
  key: CriterionKey;
  band: unknown;
  summary: string;
  tip: string;
}

interface RawAnswer {
  questionId: string;
  band: unknown;
  note: string;
  upgrade?: string;
  highlights: { said: string; better: string; gloss?: string }[];
  pronunciation: { word: string; sound: string; note: string } | null;
  drill: string;
}

interface RawReport {
  criteria: RawCriterion[];
  headline: string;
  summary: string;
  strengths: unknown[];
  tips: unknown[];
  answers: RawAnswer[];
}

function localReportFor(answers: AnswerRecord[], mode: "quick" | "full" = "quick"): Report {
  return buildPracticeReport(mode, answers, undefined, {
    testId: "default",
    testTitle: "Everyday life, skills and learning",
    questions: getQuestionsForMode(mode),
    lang: "en",
  });
}

function makeRaw(answers: AnswerRecord[], overrides: Partial<RawReport> = {}): RawReport {
  return {
    criteria: [
      { key: "fluency", band: 6.5, summary: "Good flow.", tip: "Pause more." },
      { key: "vocabulary", band: 6, summary: "Clear words.", tip: "Use precise words." },
      { key: "grammar", band: 5.5, summary: "Some errors.", tip: "Check past tense." },
      { key: "pronunciation", band: 6, summary: "Clear enough.", tip: "Final sounds." },
    ],
    headline: "A good effort.",
    summary: "You answered all questions with clear ideas.",
    strengths: ["Clear ideas.", "Good examples."],
    tips: [
      { title: "Longer answers", detail: "Add detail.", drill: "Speak 60 seconds." },
      { title: "Word choice", detail: "Use new words.", drill: "Learn 5 words." },
      { title: "Final sounds", detail: "Say endings.", drill: "Say 3 words." },
    ],
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      band: 6,
      note: "Clear answer.",
      upgrade: "A better phrase.",
      highlights: [],
      pronunciation: { word: "weekend", sound: "/d/", note: "Say the final sound." },
      drill: "Repeat the sentence.",
    })),
    ...overrides,
  };
}

function bandOf(report: Report, key: CriterionKey): number | null {
  return report.criteria.find((criterion) => criterion.key === key)?.band ?? null;
}

describe("AI report normalizer", () => {
  test("keeps valid AI bands, order, context and recomputes overall", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const result = normalizeAiReport(makeRaw(SPOKEN_ANSWERS), "quick", SPOKEN_ANSWERS, local);

    expect(result.source).toBe("ai");
    expect(result.criteria.map((criterion) => criterion.key)).toEqual(KEYS);
    expect(result.criteria.map((criterion) => criterion.band)).toEqual([6.5, 6, 5.5, 6]);
    expect(result.overall).toBe(6);
    expect(result.testId).toBe("default");
    expect(result.testTitle).toBe("Everyday life, skills and learning");
    expect(result.questions?.length).toBe(3);
    expect(result.stats).toEqual(local.stats);
    expect(result.answers.map((answer) => answer.questionId)).toEqual(
      SPOKEN_ANSWERS.map((answer) => answer.questionId),
    );
    expect(result.id).not.toBe(local.id);
  });

  test("rounds and clamps AI criterion bands to half bands from 0 to 9", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria = raw.criteria.map((criterion) => {
      if (criterion.key === "fluency") return { ...criterion, band: 6.3 };
      if (criterion.key === "vocabulary") return { ...criterion, band: 10 };
      if (criterion.key === "grammar") return { ...criterion, band: -2 };
      return { ...criterion, band: 5.75 };
    });
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.criteria.map((criterion) => criterion.band)).toEqual([6.5, 9, 0, 6]);
    expect(result.overall).toBe(5.5);
  });

  test("fills a missing criterion from the local report", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria = raw.criteria.filter((criterion) => criterion.key !== "vocabulary");
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.criteria).toHaveLength(4);
    expect(bandOf(result, "vocabulary")).toBe(bandOf(local, "vocabulary"));
    expect(bandOf(result, "fluency")).toBe(6.5);
  });

  test("fills a missing spoken pronunciation band from the local report", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria = raw.criteria.filter((criterion) => criterion.key !== "pronunciation");
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(bandOf(result, "pronunciation")).toBe(bandOf(local, "pronunciation"));
  });

  test("throws on a non-numeric non-pronunciation band", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria = raw.criteria.map((criterion) =>
      criterion.key === "grammar" ? { ...criterion, band: "six" } : criterion,
    );
    expect(() => normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local)).toThrow(
      /invalid grammar band/i,
    );
  });

  test("throws when the reply is not an object or has no criteria", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    expect(() => normalizeAiReport([], "quick", SPOKEN_ANSWERS, local)).toThrow(
      /not an object/i,
    );
    expect(() =>
      normalizeAiReport({ criteria: [] }, "quick", SPOKEN_ANSWERS, local),
    ).toThrow(/no criteria/i);
  });

  test("typed-only answers remove pronunciation band and notes", () => {
    const local = localReportFor(TYPED_ANSWERS);
    const raw = makeRaw(TYPED_ANSWERS);
    raw.criteria = raw.criteria.map((criterion) =>
      criterion.key === "pronunciation" ? { ...criterion, band: 7 } : criterion,
    );
    const result = normalizeAiReport(raw, "quick", TYPED_ANSWERS, local);
    expect(bandOf(result, "pronunciation")).toBeNull();
    expect(result.overall).toBe(averageBand([6.5, 6, 5.5, null]));
    for (const answer of result.answers) {
      expect(answer.pronunciation).toBeUndefined();
      expect(answer.drill).toBeUndefined();
    }
  });

  test("spoken answers keep AI pronunciation with the estimated flag", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria = raw.criteria.map((criterion) =>
      criterion.key === "pronunciation" ? { ...criterion, band: 7.5 } : criterion,
    );
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(bandOf(result, "pronunciation")).toBe(7.5);
    expect(result.answers[0].pronunciation).toEqual({
      word: "weekend",
      sound: "/d/",
      note: "Say the final sound.",
      estimated: true,
    });
    expect(result.answers[0].drill).toBe("Repeat the sentence.");
  });

  test("ignores pronunciation band when all voice answers are under 5 seconds", () => {
    const shortVoice = SPOKEN_ANSWERS.map((answer) => ({ ...answer, durationSec: 4 }));
    const local = localReportFor(shortVoice);
    const raw = makeRaw(shortVoice);
    raw.criteria = raw.criteria.map((criterion) =>
      criterion.key === "pronunciation" ? { ...criterion, band: 7 } : criterion,
    );
    const result = normalizeAiReport(raw, "quick", shortVoice, local);
    expect(bandOf(result, "pronunciation")).toBeNull();
  });

  test("missing AI answer feedback falls back to local and unknown ids are ignored", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.answers = [
      { ...raw.answers[0], band: 8 },
      { ...raw.answers[0], questionId: "unknown-id", band: 9 },
    ];
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.answers).toHaveLength(3);
    expect(result.answers[0].questionId).toBe("p1-relax");
    expect(result.answers[0].band).toBe(8);
    expect(result.answers[0].note).toBe("Clear answer.");
    for (const index of [1, 2]) {
      expect(result.answers[index].band).toBe(local.answers[index].band);
      expect(result.answers[index].note).toBe(local.answers[index].note);
    }
  });

  test("answer bands clamp to 0.5..9 and round to half bands", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.answers = raw.answers.map((answer, index) => {
      if (index === 0) return { ...answer, band: 0 };
      if (index === 1) return { ...answer, band: 12 };
      return { ...answer, band: 6.3 };
    });
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.answers.map((answer) => answer.band)).toEqual([0.5, 9, 6.5]);
  });

  test("placeholder text and empty upgrade fields fall back safely", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS, {
      headline: "N/A",
      summary: "not applicable",
    });
    raw.answers = raw.answers.map((answer, index) =>
      index === 0
        ? { ...answer, note: "N/A", upgrade: "   ", drill: "N/A" }
        : answer,
    );
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.headline).toBe(local.headline);
    expect(result.summary).toBe(local.summary);
    expect(result.answers[0].note).toBe(local.answers[0].note);
    expect(result.answers[0].drill).toBe(local.answers[0].drill);
    expect("upgrade" in result.answers[0]).toBe(false);
  });

  test("highlights must match the transcript and overlaps are dropped", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.answers[0].highlights = [
      { said: "go for a walk", better: "take a walk", gloss: "đi dạo" },
      { said: "GO FOR A WALK", better: "take a walk" },
      { said: "not in the transcript", better: "missing" },
      { said: "weekend", better: "Saturday and Sunday", gloss: "cuối tuần" },
      { said: "cook dinner", better: "make dinner" },
    ];
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    const highlights = result.answers[0].highlights ?? [];
    expect(highlights).toHaveLength(3);
    expect(highlights[0]).toEqual({
      said: "go for a walk",
      better: "take a walk",
      gloss: "đi dạo",
      kind: "vocab",
    });
    expect(highlights[1].said).toBe("weekend");
    expect(highlights[2].said).toBe("cook dinner");
  });

  test("invalid AI highlights fall back to local highlights", () => {
    const answers: AnswerRecord[] = [
      { questionId: "p1-relax", transcript: "I am agree with this idea and I like it.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
      { questionId: "p2-skill", transcript: "I learned swimming last year.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
      { questionId: "p3-internet", transcript: "The internet helps people learn.", durationSec: 0, source: "typed", stt: "typed", confidence: null },
    ];
    const local = localReportFor(answers);
    const raw = makeRaw(answers);
    raw.answers[0].highlights = [{ said: "totally absent words", better: "better words" }];
    const result = normalizeAiReport(raw, "quick", answers, local);
    expect(result.answers[0].highlights).toEqual(local.answers[0].highlights);
    expect(result.answers[0].highlights?.length).toBeGreaterThan(0);
  });

  test("strengths are cleaned, deduplicated, capped at four and filled to two", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS, {
      strengths: ["A", "A", "N/A", "B", "C", "D", "E"],
    });
    const capped = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(capped.strengths).toEqual(["A", "B", "C", "D"]);

    const oneRaw = makeRaw(SPOKEN_ANSWERS, { strengths: ["Only one"] });
    const filled = normalizeAiReport(oneRaw, "quick", SPOKEN_ANSWERS, local);
    expect(filled.strengths.length).toBeGreaterThanOrEqual(2);
    expect(filled.strengths[0]).toBe("Only one");
    expect(new Set(filled.strengths).size).toBe(filled.strengths.length);
  });

  test("tips are capped at three and filled from local tips", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS, {
      tips: [
        { title: "One", detail: "d", drill: "dr" },
        { title: "One", detail: "d", drill: "dr" },
        { title: "", detail: "d", drill: "dr" },
        { title: "Two", detail: "d", drill: "dr" },
        { title: "Three", detail: "d", drill: "dr" },
        { title: "Four", detail: "d", drill: "dr" },
      ],
    });
    const capped = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(capped.tips.map((tip) => tip.title)).toEqual(["One", "Two", "Three"]);

    const oneRaw = makeRaw(SPOKEN_ANSWERS, {
      tips: [{ title: "Only tip", detail: "d", drill: "dr" }],
    });
    const filled = normalizeAiReport(oneRaw, "quick", SPOKEN_ANSWERS, local);
    expect(filled.tips).toHaveLength(3);
    expect(filled.tips[0].title).toBe("Only tip");
    expect(new Set(filled.tips.map((tip) => tip.title.toLowerCase())).size).toBe(3);
  });

  test("pronunciation tips are dropped when pronunciation is not assessed", () => {
    const local = localReportFor(TYPED_ANSWERS);
    const raw = makeRaw(TYPED_ANSWERS, {
      tips: [
        { title: "Final sounds", detail: "Pronunciation practice.", drill: "Say /s/." },
        { title: "One", detail: "d", drill: "dr" },
        { title: "Two", detail: "d", drill: "dr" },
        { title: "Three", detail: "d", drill: "dr" },
      ],
    });
    const result = normalizeAiReport(raw, "quick", TYPED_ANSWERS, local);
    expect(result.tips.map((tip) => tip.title)).toEqual(["One", "Two", "Three"]);
    expect(result.tips.some((tip) => /pronunciation/i.test(`${tip.title} ${tip.detail}`))).toBe(false);
  });

  test("a matching local tip title keeps the local drill", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const localTitle = local.tips[0].title;
    const raw = makeRaw(SPOKEN_ANSWERS, {
      tips: [
        { title: localTitle, detail: "Custom detail.", drill: "Custom drill." },
        { title: "Second tip", detail: "d", drill: "dr" },
        { title: "Third tip", detail: "d", drill: "dr" },
      ],
    });
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.tips[0].title).toBe(localTitle);
    expect(result.tips[0].detail).toBe("Custom detail.");
    expect(result.tips[0].drill).toBe(local.tips[0].drill);
  });

  test("long summary text is cut with an ellipsis", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS, { summary: "x".repeat(2000) });
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);
    expect(result.summary.length).toBeLessThanOrEqual(1200);
    expect(result.summary.endsWith("…")).toBe(true);
  });

  test("payload marks typed answers and includes delivery signals", () => {
    const spoken = JSON.parse(buildPayload("quick", SPOKEN_ANSWERS)) as {
      answers: Record<string, unknown>[];
      feedbackLanguage: string;
    };
    expect(spoken.feedbackLanguage).toBe("en");
    const spokenFirst = spoken.answers[0];
    expect(spokenFirst.questionId).toBe("p1-relax");
    expect(spokenFirst.part).toBe(1);
    expect(spokenFirst.spoken).toBe(true);
    expect(spokenFirst.durationSeconds).toBe(12);
    expect(typeof spokenFirst.wordsPerMinute).toBe("number");
    expect(spokenFirst.asrConfidence).toBe(0.92);
    expect(spokenFirst.sttProvider).toBe("deepgram");
    expect(typeof spokenFirst.fillerCount).toBe("number");
    expect(spokenFirst.editingNote).toBeUndefined();

    const typed = JSON.parse(buildPayload("quick", TYPED_ANSWERS)) as {
      answers: Record<string, unknown>[];
    };
    const typedFirst = typed.answers[0];
    expect(typedFirst.spoken).toBe(false);
    expect(typedFirst.durationSeconds).toBe(0);
    expect(typedFirst.wordsPerMinute).toBeNull();
    expect(typedFirst.asrConfidence).toBeNull();
    expect(String(typedFirst.editingNote)).toContain("Typed");

    const spokenMode = JSON.parse(buildPayload("quick", SPOKEN_ANSWERS)) as {
      answerMode: string;
    };
    expect(spokenMode.answerMode).toBe("all-spoken");
    const typedMode = JSON.parse(buildPayload("quick", TYPED_ANSWERS)) as {
      answerMode: string;
    };
    expect(typedMode.answerMode).toBe("all-typed");
  });

  test("all-typed report caps fluency and keeps pronunciation unassessed", () => {
    const local = localReportFor(TYPED_ANSWERS);
    const raw = makeRaw(TYPED_ANSWERS, {
      criteria: [
        { key: "fluency", band: 8.5, summary: "Smooth.", tip: "Link ideas." },
        { key: "vocabulary", band: 8, summary: "Strong words.", tip: "Keep going." },
        { key: "grammar", band: 8, summary: "Few errors.", tip: "Vary sentences." },
        { key: "pronunciation", band: 8, summary: "Clear.", tip: "Final sounds." },
      ],
    });
    const result = normalizeAiReport(raw, "quick", TYPED_ANSWERS, local);
    expect(bandOf(result, "fluency")).toBe(6.5);
    expect(bandOf(result, "pronunciation")).toBeNull();
  });
});
