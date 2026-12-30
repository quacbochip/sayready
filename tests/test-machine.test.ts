import { describe, expect, test } from "bun:test";

import {
  ANSWER_GRACE_SECONDS,
  GOT_IT_AUTO_ADVANCE_MS,
  MAIN_FLOW,
  PHASE_TIMEOUTS_MS,
  SCORING_TIMEOUT_MS,
  canTransition,
  hardAnswerSeconds,
  isWrapUpTime,
  recoveryActionFor,
  speechEstimateMs,
  speechWatchdogMs,
  withTimeout,
} from "@/lib/test-machine";

describe("test state machine", () => {
  test("every main flow step is valid in order", () => {
    for (let index = 0; index < MAIN_FLOW.length - 1; index += 1) {
      expect(canTransition(MAIN_FLOW[index], MAIN_FLOW[index + 1])).toBe(true);
    }
    expect(canTransition("idle", "report")).toBe(false);
  });

  test("every waiting phase has a timeout and a recovery action where needed", () => {
    expect(PHASE_TIMEOUTS_MS.examiner_speaking).toBeGreaterThan(0);
    expect(PHASE_TIMEOUTS_MS.waiting_to_record).toBeGreaterThan(0);
    expect(PHASE_TIMEOUTS_MS.transcribing).toBeGreaterThan(0);
    expect(PHASE_TIMEOUTS_MS.scoring).toBe(SCORING_TIMEOUT_MS);
    expect(SCORING_TIMEOUT_MS).toBe(60_000);
    expect(recoveryActionFor("examiner_speaking")).toBe("stop_voice");
    expect(recoveryActionFor("mic_blocked")).toBe("retry_mic");
    expect(recoveryActionFor("error")).toBe("type_instead");
    expect(recoveryActionFor("scoring")).toBe("retry_scoring");
  });

  test("examiner speech watchdog is expected length plus three seconds", () => {
    const text = "Do you live in a house or an apartment?";
    expect(speechEstimateMs(text)).toBeGreaterThan(1200);
    expect(speechWatchdogMs(text)).toBe(speechEstimateMs(text) + 3000);
    expect(speechWatchdogMs(text)).toBeLessThan(PHASE_TIMEOUTS_MS.examiner_speaking);
  });

  test("withTimeout resolves the value or times out safely", async () => {
    const fast = await withTimeout(Promise.resolve("ok"), 50);
    expect(fast).toEqual({ ok: true, value: "ok" });
    const slow = await withTimeout(new Promise<string>(() => {}), 10);
    expect(slow.ok).toBe(false);
  });

  test("answer grace and wrap-up limits match Parts 1, 2 and 3", () => {
    expect(ANSWER_GRACE_SECONDS).toBe(5);
    expect(hardAnswerSeconds(30, 1)).toBe(35);
    expect(hardAnswerSeconds(45, 3)).toBe(50);
    expect(hardAnswerSeconds(120, 2)).toBe(120);
    expect(isWrapUpTime(29.9, 30)).toBe(false);
    expect(isWrapUpTime(30, 30)).toBe(true);
    expect(GOT_IT_AUTO_ADVANCE_MS).toBe(2500);
  });
});
