import { describe, expect, test } from "bun:test";

import { validateSpeakingCase } from "../../eval/speaking/case-schema";
import starterSpoken from "../../eval/speaking/cases/starter-quick-spoken.json";
import starterTyped from "../../eval/speaking/cases/starter-quick-typed.json";

describe("speaking case schema", () => {
  test("starter cases are valid", () => {
    for (const raw of [starterTyped, starterSpoken]) {
      const result = validateSpeakingCase(raw);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.answers).toHaveLength(3);
        expect(result.value.human).toBeNull();
      }
    }
  });

  test("rejects missing answers, bad bands and typed timing", () => {
    const missing = validateSpeakingCase({
      ...starterTyped,
      answers: starterTyped.answers.slice(0, 2),
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.errors.some((error) => /missing question/i.test(error))).toBe(true);
      expect(missing.errors.some((error) => /exactly 3 answers/i.test(error))).toBe(true);
    }

    const badBand = validateSpeakingCase({
      ...starterTyped,
      human: { fluency: 6.3, vocabulary: 6, grammar: 6, pronunciation: null },
    });
    expect(badBand.ok).toBe(false);
    if (!badBand.ok) {
      expect(badBand.errors.some((error) => /human\.fluency/i.test(error))).toBe(true);
    }

    const badTyped = validateSpeakingCase({
      ...starterTyped,
      answers: starterTyped.answers.map((answer, index) =>
        index === 0 ? { ...answer, durationSec: 12, confidence: 0.9 } : answer,
      ),
    });
    expect(badTyped.ok).toBe(false);
    if (!badTyped.ok) {
      expect(badTyped.errors.some((error) => /durationSec must be 0/i.test(error))).toBe(true);
      expect(badTyped.errors.some((error) => /confidence must be null/i.test(error))).toBe(true);
    }
  });

  test("orders answers by test question order and accepts human bands", () => {
    const reversed = [...starterSpoken.answers].reverse();
    const result = validateSpeakingCase({
      ...starterSpoken,
      human: { fluency: 6, vocabulary: 6, grammar: 5.5, pronunciation: null },
      answers: reversed,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.answers.map((answer) => answer.questionId)).toEqual([
        "p1-relax",
        "p2-skill",
        "p3-internet",
      ]);
      expect(result.value.human?.pronunciation).toBeNull();
    }
  });

  test("rejects custom test ids in Phase 1", () => {
    const result = validateSpeakingCase({ ...starterTyped, testId: "custom-test" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((error) => /testId/i.test(error))).toBe(true);
    }
  });
});
