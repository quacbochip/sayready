import { afterEach, describe, expect, test } from "bun:test";

import {
  getScoringHealth,
  recordScoringEvent,
  resetScoringHealth,
  scoringAlertThresholds,
} from "@/lib/assessment/scoring-health";
import {
  needsTurnstileToken,
  turnstileAfterTests,
} from "@/lib/turnstile/policy";

const NOW = 1_800_000_000_000;

function event(overrides: Record<string, unknown> = {}) {
  return {
    at: NOW,
    durationMs: 20_000,
    outcome: "ai" as const,
    mode: "full",
    aiConfigured: true,
    ...overrides,
  };
}

const ALERT_ENV = [
  "SCORING_ALERT_WINDOW",
  "SCORING_ALERT_MIN_JOBS",
  "SCORING_ALERT_FAILURE_RATE",
  "SCORING_ALERT_P95_MS",
  "SCORING_ALERT_COOLDOWN_MS",
  "TURNSTILE_AFTER_TESTS",
];

afterEach(() => {
  resetScoringHealth();
  for (const name of ALERT_ENV) delete process.env[name];
});

describe("scoring health alerts", () => {
  test("practice fallbacks count as failures only when AI scoring is on", () => {
    for (let index = 0; index < 6; index += 1) {
      recordScoringEvent(
        event({ outcome: "practice", aiConfigured: false, durationMs: 40 }),
      );
    }
    const health = getScoringHealth();
    expect(health.failureRate).toBe(0);
    expect(health.alert.active).toBe(false);
    expect(health.practiceCount).toBe(6);
    expect(health.aiCount).toBe(0);
  });

  test("a high failure rate raises one alert per cooldown window", () => {
    recordScoringEvent(event());
    recordScoringEvent(event());
    expect(
      recordScoringEvent(event({ outcome: "practice", durationMs: 900 })),
    ).toBeNull();
    recordScoringEvent(event({ outcome: "practice", durationMs: 900 }));
    // Fifth job of the window: 3 of 5 failed (60%), enough for an alert.
    const notice = recordScoringEvent(
      event({ outcome: "practice", durationMs: 900 }),
    );
    expect(notice).not.toBeNull();
    expect(notice?.reasonLabel).toBe("failure_rate");
    expect(notice?.details.join(" ")).not.toContain("answer");

    // The next failure is inside the cooldown, so no second email.
    const second = recordScoringEvent(
      event({ at: NOW + 60_000, outcome: "practice", durationMs: 800 }),
    );
    expect(second).toBeNull();

    const health = getScoringHealth();
    expect(health.alert.active).toBe(true);
    expect(health.alert.lastSentAt).toBe(NOW);
    expect(health.failureRate).toBeCloseTo(4 / 6, 5);
    expect(health.recentFailures).toHaveLength(4);
    expect(Object.keys(health.recentFailures[0] ?? {}).sort()).toEqual([
      "at",
      "durationMs",
      "error",
      "mode",
      "outcome",
    ]);

    const afterCooldown = recordScoringEvent(
      event({ at: NOW + 31 * 60 * 1000, outcome: "practice", durationMs: 700 }),
    );
    expect(afterCooldown).not.toBeNull();
  });

  test("recovery clears the alert but keeps the last sent time", () => {
    recordScoringEvent(event());
    recordScoringEvent(event());
    recordScoringEvent(event({ outcome: "practice", durationMs: 500 }));
    recordScoringEvent(event({ outcome: "practice", durationMs: 500 }));
    recordScoringEvent(event({ outcome: "practice", durationMs: 500 }));
    expect(getScoringHealth().alert.active).toBe(true);
    for (let index = 0; index < 20; index += 1) {
      recordScoringEvent(event({ at: NOW + index }));
    }
    const health = getScoringHealth();
    expect(health.alert.active).toBe(false);
    expect(health.alert.lastSentAt).not.toBeNull();
    expect(health.failureRate).toBe(0);
  });

  test("slow scoring raises a latency alert", () => {
    for (let index = 0; index < 4; index += 1) {
      recordScoringEvent(event({ durationMs: 150_000 }));
    }
    const notice = recordScoringEvent(event({ durationMs: 150_000 }));
    expect(notice).not.toBeNull();
    expect(notice?.reasonLabel).toBe("slow_scoring");
    const health = getScoringHealth();
    expect(health.alert.active).toBe(true);
    expect(health.latencyMs.p95).toBe(150_000);
    expect(health.slowCount).toBe(5);
    expect(health.recentFailures).toHaveLength(0);
  });

  test("thresholds can be set with environment values", () => {
    process.env.SCORING_ALERT_MIN_JOBS = "2";
    process.env.SCORING_ALERT_FAILURE_RATE = "0.5";
    process.env.SCORING_ALERT_WINDOW = "10";
    const thresholds = scoringAlertThresholds();
    expect(thresholds.minJobs).toBe(2);
    expect(thresholds.window).toBe(10);
    recordScoringEvent(event());
    expect(recordScoringEvent(event({ outcome: "failed", error: "Error" }))).not.toBeNull();
    expect(getScoringHealth().failedCount).toBe(1);
  });
});

describe("bot check threshold", () => {
  test("the first three tests of a day need no token by default", () => {
    expect(turnstileAfterTests()).toBe(3);
    expect(needsTurnstileToken(0)).toBe(false);
    expect(needsTurnstileToken(2)).toBe(false);
    expect(needsTurnstileToken(3)).toBe(true);
    expect(needsTurnstileToken(10)).toBe(true);
  });

  test("zero checks every test and bad values use the default", () => {
    process.env.TURNSTILE_AFTER_TESTS = "0";
    expect(needsTurnstileToken(0)).toBe(true);
    process.env.TURNSTILE_AFTER_TESTS = "not-a-number";
    expect(turnstileAfterTests()).toBe(3);
    process.env.TURNSTILE_AFTER_TESTS = "-2";
    expect(turnstileAfterTests()).toBe(3);
    process.env.TURNSTILE_AFTER_TESTS = "5";
    expect(turnstileAfterTests()).toBe(5);
    expect(needsTurnstileToken(4)).toBe(false);
    expect(needsTurnstileToken(5)).toBe(true);
  });
});
