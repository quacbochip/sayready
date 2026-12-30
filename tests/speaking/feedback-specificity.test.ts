import { describe, expect, mock, test } from "bun:test";

import { getQuestionsForMode } from "@/lib/questions";
import { buildPracticeReport } from "@/lib/scoring";
import type { AnswerRecord, CriterionKey, Report } from "@/lib/types";

// The AI modules import "server-only", which throws outside a server bundle.
// Mock that marker before loading them. No network or AI call is made.
mock.module("server-only", () => ({}));
const { normalizeAiReport } = await import("@/lib/ai/assessment-normalizer");
const { SYSTEM_PROMPT, VIETNAMESE_FEEDBACK_INSTRUCTION } = await import(
  "@/lib/ai/assessment-prompt"
);

const CONTEXT = {
  testId: "default",
  testTitle: "Everyday life, skills and learning",
  questions: getQuestionsForMode("quick"),
  lang: "en" as const,
};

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

const INFLATED_PRAISE = /\b(?:flawless|perfect|outstanding|native[- ]like|rich)\b/i;

function localReportFor(answers: AnswerRecord[]): Report {
  return buildPracticeReport("quick", answers, undefined, CONTEXT);
}

function makeRaw(
  answers: AnswerRecord[],
  bands: Partial<Record<CriterionKey, number | null>> = {},
  answerBand = 7,
) {
  const bandFor = (key: CriterionKey) => bands[key] ?? 7;
  return {
    criteria: [
      {
        key: "fluency" as const,
        band: bandFor("fluency"),
        summary: "Your fluency is outstanding.",
        tip: "Add one clear example.",
      },
      {
        key: "vocabulary" as const,
        band: bandFor("vocabulary"),
        summary: "Clear words.",
        tip: "Use exact words.",
      },
      {
        key: "grammar" as const,
        band: bandFor("grammar"),
        summary: "Good control.",
        tip: "Check past tense.",
      },
      {
        key: "pronunciation" as const,
        band: bandFor("pronunciation"),
        summary: "Clear enough.",
        tip: "Say endings.",
      },
    ],
    headline: "Outstanding performance.",
    summary: "Your answers were flawless and clear.",
    strengths: ["Outstanding control of linking words.", "Clear ideas."],
    tips: [
      {
        title: "Add detail",
        detail: "Your answers were perfect already.",
        drill: "Speak for 60 seconds.",
      },
      { title: "Word choice", detail: "Use exact words.", drill: "Learn five words." },
      { title: "Final sounds", detail: "Say endings clearly.", drill: "Say three words." },
    ],
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      band: answerBand,
      note: "Your answer was outstanding and clear.",
      upgrade: "A natural phrase.",
      highlights: [],
      pronunciation:
        answer.source === "voice"
          ? { word: "weekend", sound: "/d/", note: "Say the final sound." }
          : null,
      drill: "Repeat the sentence.",
    })),
  };
}

describe("feedback specificity", () => {
  test("system prompt asks for specific fixes from the candidate's own words", () => {
    expect(SYSTEM_PROMPT).toContain(
      "Every answer note must name the single most useful fix for that answer, using the candidate's own words.",
    );
    expect(SYSTEM_PROMPT).toContain("highlights: 0 to 3 per answer");
    expect(SYSTEM_PROMPT).toContain("Never claim an error that is not in the text.");
    expect(SYSTEM_PROMPT).toContain("Do not use generic filler.");
    expect(SYSTEM_PROMPT).toContain(
      'do not use words like "flawless", "perfect", "outstanding", "native-like" or "rich" unless that criterion band is 8.0 or higher',
    );
    expect(VIETNAMESE_FEEDBACK_INSTRUCTION).toContain(
      'Keep the "upgrade" field and highlights "said" and "better" in English.',
    );
  });

  test("local highlights quote the transcript exactly and stay at three fixes", () => {
    const transcript =
      "I am agree with this idea. It is Very good and very happy. I have 20 years old.";
    const answers: AnswerRecord[] = [
      {
        questionId: "p1-relax",
        transcript,
        durationSec: 0,
        source: "typed",
        stt: "typed",
        confidence: null,
      },
      ...SPOKEN_ANSWERS.slice(1).map((answer) => ({
        ...answer,
        source: "typed" as const,
        stt: "typed" as const,
        durationSec: 0,
        confidence: null,
      })),
    ];
    const report = localReportFor(answers);
    const highlights = report.answers[0].highlights ?? [];

    expect(highlights.length).toBeGreaterThan(0);
    expect(highlights.length).toBeLessThanOrEqual(3);
    for (const highlight of highlights) {
      expect(transcript.includes(highlight.said)).toBe(true);
    }
    expect(
      highlights.some(
        (highlight) => highlight.said === "I am agree" && highlight.kind === "grammar",
      ),
    ).toBe(true);
    // The upgrade quotes the candidate's own text, with its casing.
    expect(
      highlights.some(
        (highlight) =>
          highlight.said === "Very good" &&
          highlight.better === "really useful" &&
          highlight.kind === "vocab",
      ),
    ).toBe(true);
  });

  test("AI praise above the scored band falls back to local text", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const result = normalizeAiReport(
      makeRaw(SPOKEN_ANSWERS),
      "quick",
      SPOKEN_ANSWERS,
      local,
    );

    expect(result.overall).toBe(7);
    const fluency = result.criteria.find((criterion) => criterion.key === "fluency");
    const localFluency = local.criteria.find((criterion) => criterion.key === "fluency");
    expect(fluency?.summary).toBe(localFluency?.summary);
    expect(fluency?.summary).not.toMatch(INFLATED_PRAISE);

    // Valid AI text at the same band is kept.
    const vocabulary = result.criteria.find((criterion) => criterion.key === "vocabulary");
    expect(vocabulary?.summary).toBe("Clear words.");

    expect(result.headline).toBe(local.headline);
    expect(result.summary).toBe(local.summary);
    expect(result.strengths.length).toBeGreaterThanOrEqual(2);
    for (const strength of result.strengths) {
      expect(strength).not.toMatch(INFLATED_PRAISE);
    }
    expect(result.tips).toHaveLength(3);
    for (const tip of result.tips) {
      expect(`${tip.title} ${tip.detail} ${tip.drill}`).not.toMatch(INFLATED_PRAISE);
    }
    expect(result.tips.some((tip) => tip.title === "Word choice")).toBe(true);

    result.answers.forEach((answer, index) => {
      expect(answer.note).toBe(local.answers[index].note);
      expect(answer.note).not.toMatch(INFLATED_PRAISE);
    });
  });

  test("grammar tense names like 'present perfect' are not praise", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const raw = makeRaw(SPOKEN_ANSWERS);
    raw.criteria[2].tip =
      "Use the present perfect tense for 'learned': 'I have learned'.";
    raw.criteria[0].summary = "A perfect answer with no errors.";
    const result = normalizeAiReport(raw, "quick", SPOKEN_ANSWERS, local);

    const grammar = result.criteria.find(
      (criterion) => criterion.key === "grammar",
    );
    expect(grammar?.tip).toBe(
      "Use the present perfect tense for 'learned': 'I have learned'.",
    );

    const fluency = result.criteria.find(
      (criterion) => criterion.key === "fluency",
    );
    const localFluency = local.criteria.find(
      (criterion) => criterion.key === "fluency",
    );
    expect(fluency?.summary).toBe(localFluency?.summary);
  });

  test("AI praise stays when the band is 8.0 or higher", () => {
    const local = localReportFor(SPOKEN_ANSWERS);
    const bands: Partial<Record<CriterionKey, number>> = {
      fluency: 8.5,
      vocabulary: 8.5,
      grammar: 8.5,
      pronunciation: 8.5,
    };
    const raw = makeRaw(SPOKEN_ANSWERS, bands, 8.5);
    raw.criteria[0].summary =
      "Your fluency is outstanding, with clear ideas about 'weekend' walks.";
    const result = normalizeAiReport(
      raw,
      "quick",
      SPOKEN_ANSWERS,
      local,
    );

    expect(result.overall).toBe(8.5);
    const fluency = result.criteria.find((criterion) => criterion.key === "fluency");
    expect(fluency?.summary).toBe(
      "Your fluency is outstanding, with clear ideas about 'weekend' walks.",
    );
    expect(result.headline).toBe("Outstanding performance.");
    expect(result.summary).toBe("Your answers were flawless and clear.");
    expect(result.strengths).toContain("Outstanding control of linking words.");
    expect(result.tips.some((tip) => tip.title === "Add detail")).toBe(true);
    for (const answer of result.answers) {
      expect(answer.note).toBe("Your answer was outstanding and clear.");
    }
  });
});
