import { describe, expect, test } from "bun:test";

import { isSubmissionId, newSubmissionId } from "@/lib/assessment/submission-id";
import {
  MAX_SCORING_WAIT_MS,
  RESUMABLE_AGE_MS,
  parsePendingAssessment,
} from "@/lib/pending-assessment";

function validPending(now: number) {
  return {
    submissionId: newSubmissionId(),
    jobId: "job-1",
    createdAt: now - 5_000,
    mode: "full",
    testId: "default",
    testTitle: "Everyday life",
    questions: [
      {
        id: "p1-01",
        part: 1,
        level: "easy",
        topic: "Home",
        prompt: "Where do you live?",
        prepSeconds: 0,
        answerSeconds: 30,
        hint: "",
      },
    ],
    answers: [
      {
        questionId: "p1-01",
        transcript: "I live in a small flat near the city centre.",
        durationSec: 0,
        source: "typed",
        stt: "typed",
        confidence: null,
      },
    ],
    lang: "en",
  };
}

describe("submission ids", () => {
  test("new ids are valid UUID submission ids", () => {
    const first = newSubmissionId();
    const second = newSubmissionId();
    expect(isSubmissionId(first)).toBe(true);
    expect(isSubmissionId(second)).toBe(true);
    expect(first).not.toBe(second);
  });

  test("bad values are rejected", () => {
    expect(isSubmissionId("")).toBe(false);
    expect(isSubmissionId("not-a-uuid")).toBe(false);
    expect(isSubmissionId(null)).toBe(false);
    expect(isSubmissionId(42)).toBe(false);
  });
});

describe("pending assessment", () => {
  const now = 1_800_000_000_000;

  test("a recent pending test is read back for resume", () => {
    const value = validPending(now);
    const parsed = parsePendingAssessment(JSON.stringify(value), now);
    expect(parsed).not.toBeNull();
    expect(parsed?.submissionId).toBe(value.submissionId);
    expect(parsed?.jobId).toBe("job-1");
    expect(parsed?.answers).toHaveLength(1);
  });

  test("a pending test without a job id is still valid", () => {
    const parsed = parsePendingAssessment(
      JSON.stringify({ ...validPending(now), jobId: null }),
      now,
    );
    expect(parsed?.jobId).toBeNull();
  });

  test("old or broken pending tests are dropped", () => {
    const old = { ...validPending(now), createdAt: now - RESUMABLE_AGE_MS - 1 };
    expect(parsePendingAssessment(JSON.stringify(old), now)).toBeNull();
    expect(parsePendingAssessment("{not json", now)).toBeNull();
    expect(parsePendingAssessment(null, now)).toBeNull();
    expect(
      parsePendingAssessment(
        JSON.stringify({ ...validPending(now), mode: "other" }),
        now,
      ),
    ).toBeNull();
    expect(
      parsePendingAssessment(
        JSON.stringify({ ...validPending(now), submissionId: "bad" }),
        now,
      ),
    ).toBeNull();
    expect(
      parsePendingAssessment(
        JSON.stringify({ ...validPending(now), answers: [] }),
        now,
      ),
    ).toBeNull();
  });

  test("the scoring wait limit is five minutes", () => {
    expect(MAX_SCORING_WAIT_MS).toBe(5 * 60 * 1000);
    expect(MAX_SCORING_WAIT_MS).toBeLessThan(RESUMABLE_AGE_MS);
  });
});
