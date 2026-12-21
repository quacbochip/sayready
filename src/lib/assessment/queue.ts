import "server-only";

import { randomUUID } from "node:crypto";

import { saveAttempt } from "@/lib/attempts/store";
import type { Report } from "@/lib/types";

import { generateAssessmentReport } from "./service";
import type { AssessmentRequest } from "./validation";

export type AssessmentJobStatus = "queued" | "running" | "done" | "error";

interface AssessmentJob {
  id: string;
  status: AssessmentJobStatus;
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
  request?: AssessmentRequest;
  clientId?: string | null;
  report?: Report;
  error?: string;
}

interface AssessmentQueueState {
  jobs: Map<string, AssessmentJob>;
  waiting: string[];
  running: number;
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
    };
  }
  return globalForQueue.__saythiAssessmentQueue;
}

function maxConcurrency(): number {
  const parsed = Number(process.env.AI_MAX_CONCURRENCY);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_MAX_CONCURRENCY;
  return Math.min(MAX_CONCURRENCY_CAP, Math.max(1, Math.floor(parsed)));
}

function prune(state: AssessmentQueueState): void {
  const now = Date.now();
  for (const [id, job] of state.jobs) {
    if (job.finishedAt && now - job.finishedAt > JOB_TTL_MS) {
      state.jobs.delete(id);
    }
  }
  if (state.jobs.size <= MAX_KEPT_JOBS) return;
  for (const [id, job] of state.jobs) {
    if (state.jobs.size <= MAX_KEPT_JOBS) break;
    if (job.finishedAt) state.jobs.delete(id);
  }
}

function queuePosition(state: AssessmentQueueState, id: string): number | null {
  const index = state.waiting.indexOf(id);
  return index === -1 ? null : index + 1;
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
        await saveAttempt(request, report, clientId);
      })
      .catch(async (error: unknown) => {
        job.status = "error";
        job.error = "We could not score this test. Please try again.";
        console.error(
          "Assessment job failed.",
          error instanceof Error ? error.name : "UnknownError",
        );
        await saveAttempt(request, null, clientId);
      })
      .finally(() => {
        job.finishedAt = Date.now();
        state.running = Math.max(0, state.running - 1);
        prune(state);
        pump();
      });
  }
}

/**
 * Adds one validated test to the shared scoring queue.
 * Returns null when the queue already holds too many waiting tests.
 * The queue lives in server memory (single Node process on Render).
 */
export function enqueueAssessment(
  request: AssessmentRequest,
  clientId?: string | null,
): { jobId: string } | null {
  const state = queueState();
  prune(state);
  if (state.waiting.length >= MAX_WAITING) return null;
  const id = randomUUID();
  state.jobs.set(id, {
    id,
    status: "queued",
    createdAt: Date.now(),
    request,
    clientId: clientId ?? null,
  });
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
