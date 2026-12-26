/**
 * In-memory scoring health for the admin panel and alert emails.
 * Kept free of server-only imports so unit tests can read it.
 * One Node process on Render holds the state; a restart clears it.
 */

export type ScoringOutcome = "ai" | "practice" | "failed";

/** One finished scoring job. It holds numbers and names only: no answers. */
export interface ScoringEvent {
  at: number;
  durationMs: number;
  outcome: ScoringOutcome;
  mode: string;
  aiConfigured: boolean;
  error: string | null;
}

export interface ScoringEventInput {
  at?: number;
  durationMs: number;
  outcome: ScoringOutcome;
  mode: string;
  aiConfigured: boolean;
  error?: string | null;
}

/** Raised when an alert email should go out now. */
export interface ScoringAlertNotice {
  at: number;
  reasonLabel: string;
  summary: string;
  details: string[];
}

export interface ScoringAlertState {
  active: boolean;
  reasonLabel: string | null;
  summary: string | null;
  since: number | null;
  lastSentAt: number | null;
}

export interface ScoringThresholds {
  window: number;
  minJobs: number;
  failureRate: number;
  p95Ms: number;
  cooldownMs: number;
}

export interface ScoringFailureSummary {
  at: number;
  mode: string;
  outcome: "practice" | "failed";
  durationMs: number;
  error: string | null;
}

export interface ScoringHealthSnapshot {
  total: number;
  aiCount: number;
  practiceCount: number;
  failedCount: number;
  aiConfigured: boolean;
  windowEvents: number;
  failureRate: number | null;
  latencyMs: { p50: number | null; p95: number | null; max: number | null };
  slowCount: number;
  alert: ScoringAlertState;
  recentFailures: ScoringFailureSummary[];
  thresholds: ScoringThresholds;
}

interface ScoringHealthState {
  events: ScoringEvent[];
  total: number;
  aiCount: number;
  practiceCount: number;
  failedCount: number;
  alert: ScoringAlertState;
}

const MAX_EVENTS = 200;
const DEFAULT_WINDOW = 20;
const DEFAULT_MIN_JOBS = 5;
const DEFAULT_FAILURE_RATE = 0.5;
const DEFAULT_P95_MS = 120_000;
const DEFAULT_COOLDOWN_MS = 30 * 60 * 1000;

const globalForHealth = globalThis as unknown as {
  __saythiScoringHealth?: ScoringHealthState;
};

function healthState(): ScoringHealthState {
  if (!globalForHealth.__saythiScoringHealth) {
    globalForHealth.__saythiScoringHealth = {
      events: [],
      total: 0,
      aiCount: 0,
      practiceCount: 0,
      failedCount: 0,
      alert: {
        active: false,
        reasonLabel: null,
        summary: null,
        since: null,
        lastSentAt: null,
      },
    };
  }
  return globalForHealth.__saythiScoringHealth;
}

function envNumber(name: string, fallback: number, minimum = 0): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < minimum) return fallback;
  return parsed;
}

/** Reads the alert thresholds from the environment each time, so changes need no restart. */
export function scoringAlertThresholds(): ScoringThresholds {
  const window = Math.max(
    1,
    Math.min(MAX_EVENTS, Math.round(envNumber("SCORING_ALERT_WINDOW", DEFAULT_WINDOW, 1))),
  );
  const minJobs = Math.max(
    1,
    Math.min(window, Math.round(envNumber("SCORING_ALERT_MIN_JOBS", DEFAULT_MIN_JOBS, 1))),
  );
  const rawRate = envNumber("SCORING_ALERT_FAILURE_RATE", DEFAULT_FAILURE_RATE, 0);
  const failureRate = rawRate > 1 ? 1 : rawRate;
  return {
    window,
    minJobs,
    failureRate,
    p95Ms: Math.max(1, Math.round(envNumber("SCORING_ALERT_P95_MS", DEFAULT_P95_MS, 1))),
    cooldownMs: Math.max(
      0,
      Math.round(envNumber("SCORING_ALERT_COOLDOWN_MS", DEFAULT_COOLDOWN_MS, 0)),
    ),
  };
}

function isScoringFailure(event: ScoringEvent): boolean {
  if (event.outcome === "failed") return true;
  return event.outcome === "practice" && event.aiConfigured;
}

function percentile(sorted: number[], ratio: number): number | null {
  if (sorted.length === 0) return null;
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(ratio * sorted.length) - 1),
  );
  return sorted[index] ?? null;
}

function windowMetrics(events: ScoringEvent[], thresholds: ScoringThresholds) {
  const recent = events.slice(-thresholds.window);
  const failures = recent.filter(isScoringFailure);
  const failureRate = recent.length === 0 ? null : failures.length / recent.length;
  const durations = recent.map((event) => event.durationMs).sort((a, b) => a - b);
  const p50 = percentile(durations, 0.5);
  const p95 = percentile(durations, 0.95);
  const max = durations.length > 0 ? durations[durations.length - 1] : null;
  const enoughJobs = recent.length >= thresholds.minJobs;
  const highFailures =
    enoughJobs && failureRate !== null && failureRate >= thresholds.failureRate;
  const slow = enoughJobs && p95 !== null && p95 >= thresholds.p95Ms;
  return {
    recent,
    failures,
    failureRate,
    durations,
    p50,
    p95,
    max,
    highFailures,
    slow,
  };
}

function reasonLabelFor(highFailures: boolean, slow: boolean): string | null {
  if (highFailures && slow) return "failure_rate_and_slow_scoring";
  if (highFailures) return "failure_rate";
  if (slow) return "slow_scoring";
  return null;
}

/**
 * Records one finished scoring job and updates the alert state.
 * Returns a notice when an alert email should go out now; the caller sends it.
 * Repeated alerts wait for the cooldown time.
 */
export function recordScoringEvent(
  input: ScoringEventInput,
  now: number = input.at ?? Date.now(),
): ScoringAlertNotice | null {
  const state = healthState();
  const event: ScoringEvent = {
    at: input.at ?? now,
    durationMs: Math.max(0, Math.round(input.durationMs)),
    outcome: input.outcome,
    mode: input.mode,
    aiConfigured: input.aiConfigured,
    error: input.error ?? null,
  };
  state.events.push(event);
  if (state.events.length > MAX_EVENTS) {
    state.events.splice(0, state.events.length - MAX_EVENTS);
  }
  state.total += 1;
  if (event.outcome === "ai") state.aiCount += 1;
  else if (event.outcome === "practice") state.practiceCount += 1;
  else state.failedCount += 1;

  const thresholds = scoringAlertThresholds();
  const metrics = windowMetrics(state.events, thresholds);
  const reasonLabel = reasonLabelFor(metrics.highFailures, metrics.slow);

  if (!reasonLabel) {
    state.alert = {
      active: false,
      reasonLabel: null,
      summary: null,
      since: null,
      lastSentAt: state.alert.lastSentAt,
    };
    return null;
  }

  const windowCount = metrics.recent.length;
  const failurePercent = Math.round((metrics.failureRate ?? 0) * 100);
  const p95Seconds = Math.round((metrics.p95 ?? 0) / 1000);
  const summary =
    `In the last ${windowCount} scoring jobs: ${metrics.failures.length} failed or fell back to the practice estimator (${failurePercent}%), p95 scoring time ${p95Seconds}s.`;
  const details = [
    `Window: last ${windowCount} jobs, thresholds: ${Math.round(thresholds.failureRate * 100)}% failures, ${Math.round(thresholds.p95Ms / 1000)}s p95, at least ${thresholds.minJobs} jobs.`,
    `Totals since start: ${state.total} jobs, ${state.aiCount} AI, ${state.practiceCount} practice estimator, ${state.failedCount} failed.`,
    ...metrics.failures
      .slice(-3)
      .map(
        (item) =>
          `Recent: ${new Date(item.at).toISOString()} ${item.mode} ${item.outcome}${item.error ? ` (${item.error})` : ""}, ${Math.round(item.durationMs / 1000)}s.`,
      ),
  ];

  if (!state.alert.active) state.alert.since = now;
  state.alert.active = true;
  state.alert.reasonLabel = reasonLabel;
  state.alert.summary = summary;

  if (
    state.alert.lastSentAt === null ||
    now - state.alert.lastSentAt >= thresholds.cooldownMs
  ) {
    state.alert.lastSentAt = now;
    return { at: now, reasonLabel, summary, details };
  }
  return null;
}

/** Returns the current scoring numbers and alert state for the admin panel. */
export function getScoringHealth(): ScoringHealthSnapshot {
  const state = healthState();
  const thresholds = scoringAlertThresholds();
  const metrics = windowMetrics(state.events, thresholds);
  const last = state.events[state.events.length - 1];
  const recentFailures: ScoringFailureSummary[] = state.events
    .filter(isScoringFailure)
    .slice(-10)
    .reverse()
    .map((event) => ({
      at: event.at,
      mode: event.mode,
      outcome: event.outcome === "failed" ? "failed" : "practice",
      durationMs: event.durationMs,
      error: event.error,
    }));
  return {
    total: state.total,
    aiCount: state.aiCount,
    practiceCount: state.practiceCount,
    failedCount: state.failedCount,
    aiConfigured: last?.aiConfigured ?? false,
    windowEvents: metrics.recent.length,
    failureRate: metrics.failureRate,
    latencyMs: { p50: metrics.p50, p95: metrics.p95, max: metrics.max },
    slowCount: metrics.durations.filter((value) => value >= thresholds.p95Ms).length,
    alert: { ...state.alert },
    recentFailures,
    thresholds,
  };
}

/** Clears all scoring health state. Used by tests. */
export function resetScoringHealth(): void {
  globalForHealth.__saythiScoringHealth = undefined;
}
