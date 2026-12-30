import { describe, expect, test } from "bun:test";

import { isSubmissionId } from "@/lib/assessment/submission-id";
import { createScoringGate, createTestSession } from "@/lib/test-session";

describe("test session and scoring guard", () => {
  test("each new or retake session gets fresh ids", () => {
    const first = createTestSession(1000);
    const retake = createTestSession(2000);
    expect(isSubmissionId(first.sessionId)).toBe(true);
    expect(isSubmissionId(first.submissionId)).toBe(true);
    expect(retake.sessionId).not.toBe(first.sessionId);
    expect(retake.submissionId).not.toBe(first.submissionId);
    expect(retake.startedAt).toBe(2000);
  });

  test("double submit scores one session once", () => {
    const session = createTestSession();
    const gate = createScoringGate();
    expect(gate.tryStart(session.sessionId)).toBe(true);
    expect(gate.isRunning(session.sessionId)).toBe(true);
    // A second tap while the first run is active is ignored.
    expect(gate.tryStart(session.sessionId)).toBe(false);
    expect(gate.tryStart(session.sessionId)).toBe(false);
    gate.finish(session.sessionId);
    expect(gate.isRunning(session.sessionId)).toBe(false);
    // A real retry after an error or timeout may run again.
    expect(gate.tryStart(session.sessionId)).toBe(true);
    gate.finish(session.sessionId);
  });

  test("a retake gates the new session, not the old one", () => {
    const oldSession = createTestSession();
    const newSession = createTestSession();
    const gate = createScoringGate();
    expect(gate.tryStart(oldSession.sessionId)).toBe(true);
    gate.reset();
    expect(gate.tryStart(newSession.sessionId)).toBe(true);
    expect(gate.tryStart(oldSession.sessionId)).toBe(false);
    gate.finish(newSession.sessionId);
    expect(gate.isRunning(newSession.sessionId)).toBe(false);
  });

  test("empty session ids never start scoring", () => {
    const gate = createScoringGate();
    expect(gate.tryStart("")).toBe(false);
  });
});
