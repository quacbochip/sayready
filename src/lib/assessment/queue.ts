import "server-only";

import { randomUUID } from "node:crypto";

import { isAiScoringConfigured } from "@/lib/ai";
import { isSubmissionId } from "@/lib/assessment/submission-id";
import { saveAttempt } from "@/lib/attempts/store";
import type { Report } from "@/lib/types";

import { notifyScoringAlert } from "./alert";
import {
  recordScoringEvent,
  type ScoringOutcome,
} from "./scoring-health";
import { generateAssessmentReport } from "./service";
import type { AssessmentRequest } from "./validation";

export type AssessmentJobStatus = "queued" | "running" | "done" | "error";

interface AssessmentJob {
  id: string;
  status: AssessmentJobStatus;
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
  mode: string;
  request?: AssessmentRequest;
  clientId?: string | null;
  submissionId?: string | null;
  report?: Report;
  error?: string;
}

interface AssessmentQueueState {
  jobs: Map<string, AssessmentJob>;
  waiting: string[];
  running: number;
  /** Submission id to job id, so one submission is scored only once. */
  submissions: Map<string, string>;
}

/** Public view of one scoring job returned by GET /api/assess. */
export interface AssessmentJobSnapshot {
  status: AssessmentJobStatus;
  position: number | null;
  waiting: number;
  report?: Report;
  error?: string;
}

const DEFAULT_MAX_CONCURRENCY = 10;
const MAX_CONCURRENCY_CAP = 50;
const MAX_WAITING = 200;
const JOB_TTL_MS = 30 * 60 * 1000;
const MAX_KEPT_JOBS = 800;

const globalForQueue = globalThis as unknown as {
  __saythiAssessmentQueue?: AssessmentQueueState;
};

function queueState(): AssessmentQueueState {
  if (!globalForQueue.__saythiAssessmentQueue) {
    globalForQueue.__saythiAssessmentQueue = {
      jobs: new Map(),
      waiting: [],
      running: 0,
      submissions: new Map(),
    };
  }
  const state = globalForQueue.__saythiAssessmentQueue;
  if (!state.submissions) state.submissions = new Map();
  return state;
}

function maxConcurrency(): number {
  const parsed = Number(process.env.AI_MAX_CONCURRENCY);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_MAX_CONCURRENCY;
  return Math.min(MAX_CONCURRENCY_CAP, Math.max(1, Math.floor(parsed)));
}

function dropJob(state: AssessmentQueueState, job: AssessmentJob): void {
  state.jobs.delete(job.id);
  if (job.submissionId && state.submissions.get(job.submissionId) === job.id) {
    state.submissions.delete(job.submissionId);
  }
}

function prune(state: AssessmentQueueState): void {
  const now = Date.now();
  for (const job of [...state.jobs.values()]) {
    if (job.finishedAt && now - job.finishedAt > JOB_TTL_MS) {
      dropJob(state, job);
    }
  }
  if (state.jobs.size <= MAX_KEPT_JOBS) return;
  for (const job of [...state.jobs.values()]) {
    if (state.jobs.size <= MAX_KEPT_JOBS) break;
    if (job.finishedAt) dropJob(state, job);
  }
}

function queuePosition(state: AssessmentQueueState, id: string): number | null {
  const index = state.waiting.indexOf(id);
  return index === -1 ? null : index + 1;
}

/** Records one finished job and sends an alert when scoring is unhealthy. */
function finishScoring(
  job: AssessmentJob,
  outcome: ScoringOutcome,
  error?: string,
): void {
  const finishedAt = job.finishedAt ?? Date.now();
  job.finishedAt = finishedAt;
  const notice = recordScoringEvent({
    at: finishedAt,
    durationMs: Math.max(0, finishedAt - (job.startedAt ?? job.createdAt)),
    outcome,
    mode: job.mode,
    aiConfigured: isAiScoringConfigured(),
    error: error ?? null,
  });
  if (notice) {
    void notifyScoringAlert(notice).catch(() => {});
  }
}

/** Current queue size for the admin scoring health panel. */
export function getAssessmentQueueStats(): {
  waiting: number;
  running: number;
  limit: number;
} {
  const state = queueState();
  return {
    waiting: state.waiting.length,
    running: state.running,
    limit: maxConcurrency(),
  };
}

function pump(): void {
  const state = queueState();
  const limit = maxConcurrency();
  while (state.running < limit && state.waiting.length > 0) {
    const id = state.waiting.shift();
    if (!id) break;
    const job = state.jobs.get(id);
    if (!job || job.status !== "queued") continue;

    job.status = "running";
    job.startedAt = Date.now();
    const request = job.request;
    const clientId = job.clientId ?? null;
    job.request = undefined;
    state.running += 1;

    if (!request) {
      job.status = "error";
      job.error = "The scoring job was missing its answers.";
      job.finishedAt = Date.now();
      finishScoring(job, "failed", "MissingRequest");
      state.running -= 1;
      continue;
    }

    void generateAssessmentReport(request.mode, request.answers, {
      testId: request.testId,
      testTitle: request.testTitle,
      questions: request.questions,
      lang: request.lang,
    })
      .then(async (report) => {
        job.report = report;
        job.status = "done";
        job.finishedAt = Date.now();
        finishScoring(job, report.source === "ai" ? "ai" : "practice");
        await saveAttempt(request, report, clientId);
      })
      .catch(async (error: unknown) => {
        job.status = "error";
        job.error = "We could not score this test. Please try again.";
        job.finishedAt = Date.now();
        const errorName =
          error instanceof Error ? error.name : "UnknownError";
        finishScoring(job, "failed", errorName);
        console.error("Assessment job failed.", errorName);
        await saveAttempt(request, null, clientId);
      })
      .finally(() => {
        if (!job.finishedAt) job.finishedAt = Date.now();
        state.running = Math.max(0, state.running - 1);
        prune(state);
        pump();
      });
  }
}

/**
 * Returns the job id already saved for one submission, or null when the
 * submission is new, failed or already gone. A retry then polls the same job
 * instead of asking the AI to score the same test again.
 */
export function findAssessmentJobId(submissionId: string): string | null {
  if (!isSubmissionId(submissionId)) return null;
  const state = queueState();
  prune(state);
  const id = state.submissions.get(submissionId);
  if (!id) return null;
  const job = state.jobs.get(id);
  if (!job || job.status === "error") return null;
  return job.id;
}

/**
 * Adds one validated test to the shared scoring queue.
 * Returns null when the queue already holds too many waiting tests.
 * The queue lives in server memory (single Node process on Render).
 * The same submission id returns the existing job while it is queued,
 * running or done; a failed job is replaced by a new one.
 */
export function enqueueAssessment(
  request: AssessmentRequest,
  clientId?: string | null,
  submissionId?: string | null,
): { jobId: string } | null {
  const state = queueState();
  prune(state);
  const key =
    submissionId && isSubmissionId(submissionId)
      ? submissionId.toLowerCase()
      : null;
  if (key) {
    const existingId = state.submissions.get(key);
    const existing = existingId ? state.jobs.get(existingId) : undefined;
    if (existing && existing.status !== "error") {
      return { jobId: existing.id };
    }
  }
  if (state.waiting.length >= MAX_WAITING) return null;
  const id = randomUUID();
  state.jobs.set(id, {
    id,
    status: "queued",
    createdAt: Date.now(),
    mode: request.mode,
    request,
    clientId: clientId ?? null,
    submissionId: key,
  });
  if (key) state.submissions.set(key, id);
  state.waiting.push(id);
  pump();
  return { jobId: id };
}

/** Returns the current state of one scoring job, or null when it is unknown. */
export function getAssessmentJob(id: string): AssessmentJobSnapshot | null {
  const state = queueState();
  prune(state);
  const job = state.jobs.get(id);
  if (!job) return null;
  return {
    status: job.status,
    position: job.status === "queued" ? queuePosition(state, id) : null,
    waiting: state.waiting.length,
    ...(job.status === "done" && job.report ? { report: job.report } : {}),
    ...(job.status === "error" && job.error ? { error: job.error } : {}),
  };
}
