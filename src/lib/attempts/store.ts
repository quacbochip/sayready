import "server-only";

import type { AssessmentRequest } from "@/lib/assessment/validation";
import { getPool, hasDatabase } from "@/lib/db";
import type { CriterionKey, Report } from "@/lib/types";

const CRITERION_KEYS: CriterionKey[] = [
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
];

/** One scored test summary for the candidate's own history page. */
export interface ClientAttemptSummary {
  id: string;
  reportId: string | null;
  createdAt: string;
  mode: string;
  testTitle: string;
  overall: number | null;
  reportSource: string | null;
  criteria: Partial<Record<CriterionKey, number | null>>;
}

/** One submitted test as stored for admin review. Text only: no audio. */
export interface SavedAttempt {
  id: string;
  createdAt: string;
  mode: string;
  testId: string;
  testTitle: string;
  lang: string;
  questions: {
    id: string;
    part: number;
    topic: string;
    prompt: string;
    bullets?: string[];
  }[];
  answers: {
    questionId: string;
    transcript: string;
    source: string;
    durationSec: number;
    stt: string;
    confidence: number | null;
  }[];
  overall: number | null;
  reportSource: string | null;
  report: Report | null;
}

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_attempts (
          id bigserial PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now(),
          client_id text,
          mode text NOT NULL,
          test_id text NOT NULL,
          test_title text NOT NULL,
          lang text NOT NULL,
          questions jsonb NOT NULL,
          answers jsonb NOT NULL,
          overall numeric(3,1),
          report_source text,
          report jsonb
        )
      `);
      await getPool().query(`
        ALTER TABLE sayready_attempts
        ADD COLUMN IF NOT EXISTS client_id text
      `);
      await getPool().query(`
        CREATE INDEX IF NOT EXISTS sayready_attempts_created_at_idx
        ON sayready_attempts (created_at DESC)
      `);
      await getPool().query(`
        CREATE INDEX IF NOT EXISTS sayready_attempts_client_idx
        ON sayready_attempts (client_id, created_at DESC)
        WHERE client_id IS NOT NULL
      `);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

/**
 * Saves one submitted test (questions, transcript text, signals and report)
 * to Postgres for admin review. Audio is never included.
 * Keeps only text fields from the request and never throws.
 */
export async function saveAttempt(
  request: AssessmentRequest,
  report?: Report | null,
  clientId?: string | null,
): Promise<void> {
  if (!hasDatabase()) return;
  try {
    await ensureSchema();
    const questions = request.questions.map((question) => ({
      id: question.id,
      part: question.part,
      topic: question.topic,
      prompt: question.prompt,
      ...(question.bullets ? { bullets: question.bullets } : {}),
    }));
    const answers = request.answers.map((answer) => ({
      questionId: answer.questionId,
      transcript: answer.transcript,
      source: answer.source,
      durationSec: answer.durationSec,
      stt: answer.stt,
      confidence: typeof answer.confidence === "number" ? answer.confidence : null,
    }));
    await getPool().query(
      `INSERT INTO sayready_attempts
         (mode, test_id, test_title, lang, questions, answers, overall, report_source, report, client_id)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9::jsonb, $10)`,
      [
        request.mode,
        request.testId,
        request.testTitle,
        request.lang,
        JSON.stringify(questions),
        JSON.stringify(answers),
        report ? report.overall : null,
        report ? report.source : null,
        report ? JSON.stringify(report) : null,
        clientId ?? null,
      ],
    );
  } catch (error) {
    console.error(
      "Could not save test attempt.",
      error instanceof Error ? error.name : "UnknownError",
    );
  }
}

/**
 * Counts saved tests that have a report (completed scored tests).
 * Returns 0 when no database is configured.
 */
export async function countCompletedAttempts(): Promise<number> {
  if (!hasDatabase()) return 0;
  await ensureSchema();
  const result = await getPool().query<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM sayready_attempts WHERE report IS NOT NULL",
  );
  return Number(result.rows[0]?.count ?? 0);
}

/** Lists recent saved tests, newest first, for the admin area. */
export async function listAttempts(limit = 50): Promise<SavedAttempt[]> {
  if (!hasDatabase()) return [];
  await ensureSchema();
  const safeLimit = Math.min(200, Math.max(1, Math.round(limit)));
  const result = await getPool().query<{
    id: string;
    created_at: Date;
    mode: string;
    test_id: string;
    test_title: string;
    lang: string;
    questions: SavedAttempt["questions"];
    answers: SavedAttempt["answers"];
    overall: string | number | null;
    report_source: string | null;
    report: Report | null;
  }>(
    `SELECT id, created_at, mode, test_id, test_title, lang,
            questions, answers, overall, report_source, report
     FROM sayready_attempts
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit],
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    createdAt: row.created_at.toISOString(),
    mode: row.mode,
    testId: row.test_id,
    testTitle: row.test_title,
    lang: row.lang,
    questions: row.questions,
    answers: row.answers,
    overall: row.overall === null ? null : Number(row.overall),
    reportSource: row.report_source,
    report: row.report,
  }));
}

function criteriaFromReport(value: unknown): Partial<Record<CriterionKey, number | null>> {
  const criteria: Partial<Record<CriterionKey, number | null>> = {};
  if (!Array.isArray(value)) return criteria;
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const entry = item as { key?: unknown; band?: unknown };
    if (
      typeof entry.key !== "string" ||
      !CRITERION_KEYS.includes(entry.key as CriterionKey)
    ) {
      continue;
    }
    criteria[entry.key as CriterionKey] =
      typeof entry.band === "number" && Number.isFinite(entry.band)
        ? entry.band
        : null;
  }
  return criteria;
}

/**
 * Deletes every saved test linked to one browser id.
 * Returns how many rows were removed.
 */
export async function deleteClientAttempts(clientId: string): Promise<number> {
  if (!hasDatabase() || !clientId) return 0;
  await ensureSchema();
  const result = await getPool().query(
    "DELETE FROM sayready_attempts WHERE client_id = $1",
    [clientId],
  );
  return result.rowCount ?? 0;
}

/**
 * Lists scored tests linked to one browser id, newest first.
 * Returns only score data: no questions, no answers, no report text.
 */
export async function listClientAttempts(
  clientId: string,
  limit = 30,
): Promise<ClientAttemptSummary[]> {
  if (!hasDatabase() || !clientId) return [];
  await ensureSchema();
  const safeLimit = Math.min(100, Math.max(1, Math.round(limit)));
  const result = await getPool().query<{
    id: string;
    report_id: string | null;
    created_at: Date;
    mode: string;
    test_title: string;
    overall: string | number | null;
    report_source: string | null;
    criteria: unknown;
  }>(
    `SELECT id, report->>'id' AS report_id, created_at, mode, test_title,
            overall, report_source, report->'criteria' AS criteria
     FROM sayready_attempts
     WHERE client_id = $1 AND report IS NOT NULL
     ORDER BY created_at DESC
     LIMIT $2`,
    [clientId, safeLimit],
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    reportId: row.report_id,
    createdAt: row.created_at.toISOString(),
    mode: row.mode,
    testTitle: row.test_title,
    overall: row.overall === null ? null : Number(row.overall),
    reportSource: row.report_source,
    criteria: criteriaFromReport(row.criteria),
  }));
}
