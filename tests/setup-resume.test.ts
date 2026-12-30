import { describe, expect, test } from "bun:test";

import {
  DEFAULT_SETUP_PREFERENCES,
  parseSetupPreferences,
  type SetupPreferences,
} from "@/lib/setup-preferences";
import { initialVoiceConsent } from "@/lib/test-session";
import {
  DRAFT_MAX_AGE_MS,
  parseTestDraft,
} from "@/lib/test-draft";

describe("setup preferences", () => {
  test("saved choices are read back", () => {
    const saved: SetupPreferences = {
      mode: "quick",
      testId: "test-1",
      handsFree: false,
      teacherReview: true,
      inputMode: "typed",
    };
    expect(parseSetupPreferences(JSON.stringify(saved))).toEqual(saved);
  });

  test("missing or bad values fall back to defaults", () => {
    expect(parseSetupPreferences(null)).toEqual(DEFAULT_SETUP_PREFERENCES);
    expect(parseSetupPreferences("{not json")).toEqual(
      DEFAULT_SETUP_PREFERENCES,
    );
    expect(
      parseSetupPreferences(
        JSON.stringify({ mode: "other", inputMode: "other", testId: 7 }),
      ),
    ).toEqual(DEFAULT_SETUP_PREFERENCES);
  });

  test("voice consent resets for every new test and retake", () => {
    expect(initialVoiceConsent()).toBe(false);
    const saved: SetupPreferences = {
      mode: "full",
      testId: "test-1",
      handsFree: true,
      teacherReview: false,
      inputMode: "voice",
    };
    const restored = parseSetupPreferences(
      JSON.stringify({ ...saved, voiceConsent: true, consent: true }),
    );
    expect(restored).toEqual(saved);
    expect("voiceConsent" in restored).toBe(false);
  });
});

describe("unfinished test draft", () => {
  const now = 1_800_000_000_000;
  const questions = [
    {
      id: "p1-relax",
      part: 1,
      level: "easy",
      topic: "Home",
      prompt: "What do you do to relax?",
      prepSeconds: 0,
      answerSeconds: 30,
      hint: "",
    },
    {
      id: "p2-skill",
      part: 2,
      level: "medium",
      topic: "Skills",
      prompt: "Describe a skill you learned.",
      prepSeconds: 60,
      answerSeconds: 120,
      hint: "",
    },
  ];

  function validDraft() {
    return {
      savedAt: now - 5_000,
      mode: "quick",
      testId: "default",
      testTitle: "Everyday life",
      questions,
      answers: [
        {
          questionId: "p1-relax",
          transcript: "I usually go for a walk by the river.",
          durationSec: 0,
          source: "typed",
          stt: "typed",
          confidence: null,
        },
      ],
      currentIndex: 1,
      typedText: "I learned to swim",
      notes: "",
      inputMode: "typed",
      handsFree: false,
      teacherReview: false,
      lang: "en",
    };
  }

  test("a recent draft is read back with its progress", () => {
    const parsed = parseTestDraft(JSON.stringify(validDraft()), now);
    expect(parsed).not.toBeNull();
    expect(parsed?.currentIndex).toBe(1);
    expect(parsed?.answers).toHaveLength(1);
    expect(parsed?.typedText).toBe("I learned to swim");
    expect(parseTestDraft(JSON.stringify(validDraft()), now)).toEqual(parsed);
  });

  test("a draft at the first question with no answers is valid", () => {
    const first = { ...validDraft(), answers: [], currentIndex: 0 };
    const parsed = parseTestDraft(JSON.stringify(first), now);
    expect(parsed?.currentIndex).toBe(0);
    expect(parsed?.answers).toHaveLength(0);
  });

  test("old or broken drafts are dropped", () => {
    const old = { ...validDraft(), savedAt: now - DRAFT_MAX_AGE_MS - 1 };
    expect(parseTestDraft(JSON.stringify(old), now)).toBeNull();
    expect(parseTestDraft("{not json", now)).toBeNull();
    expect(parseTestDraft(null, now)).toBeNull();
    expect(
      parseTestDraft(
        JSON.stringify({ ...validDraft(), inputMode: "other" }),
        now,
      ),
    ).toBeNull();
  });

  test("a draft that does not match its answers is dropped", () => {
    const wrongOrder = validDraft();
    wrongOrder.answers[0].questionId = "p2-skill";
    expect(parseTestDraft(JSON.stringify(wrongOrder), now)).toBeNull();

    const wrongCount = { ...validDraft(), answers: [] };
    expect(parseTestDraft(JSON.stringify(wrongCount), now)).toBeNull();

    const badIndex = { ...validDraft(), currentIndex: 5 };
    expect(parseTestDraft(JSON.stringify(badIndex), now)).toBeNull();
  });
});
