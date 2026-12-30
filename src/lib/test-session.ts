import { newSubmissionId } from "@/lib/assessment/submission-id";

/** One fresh test session. A retake always gets a new session. */
export interface TestSession {
  sessionId: string;
  submissionId: string;
  startedAt: number;
}

/** Voice consent always starts off for every new test and every retake. */
export function initialVoiceConsent(): boolean {
  return false;
}

/** Makes a new test session with its own submission id. */
export function createTestSession(now: number = Date.now()): TestSession {
  return {
    sessionId: newSubmissionId(),
    submissionId: newSubmissionId(),
    startedAt: now,
  };
}

/** Gate that stops a double submit from scoring one session twice. */
export interface ScoringGate {
  /** Claims the session for scoring. False when that session is already running. */
  tryStart(sessionId: string): boolean;
  /** Frees the session after a run ends, errors or times out. */
  finish(sessionId: string): void;
  /** True while this session owns the gate. */
  isRunning(sessionId: string): boolean;
  /** Clears the gate, for example when a retake starts. */
  reset(): void;
}

/** Builds a small in-memory gate for one test screen. */
export function createScoringGate(): ScoringGate {
  let active: string | null = null;
  return {
    tryStart(sessionId: string): boolean {
      // Single-flight: only one scoring run at a time, and never twice for
      // the same session. Call reset() before a retake starts.
      if (!sessionId || active !== null) return false;
      active = sessionId;
      return true;
    },
    finish(sessionId: string): void {
      if (active === sessionId) active = null;
    },
    isRunning(sessionId: string): boolean {
      return active === sessionId;
    },
    reset(): void {
      active = null;
    },
  };
}
