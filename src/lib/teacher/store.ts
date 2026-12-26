import "server-only";

import { createHash } from "node:crypto";

import { getPool, hasDatabase } from "@/lib/db";
import { deleteTeacherAudioObject } from "@/lib/teacher/audio-storage";
import {
  TEACHER_CRITERIA,
  TEACHER_RETENTION_DAYS,
  type TeacherAudioRef,
  type TeacherCriterionKey,
  type TeacherScore,
} from "@/lib/teacher/validation";

/** Error with a safe message and HTTP status for teacher request routes. */
export class TeacherStoreError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "TeacherStoreError";
    this.status = status;
  }
}

export interface TeacherRequestAnswer {
  questionId: string;
  transcript: string;
  source: string;
  durationSec: number;
  stt: string;
}

export interface TeacherQuestionSummary {
  id: string;
  part: number;
  prompt: string;
}

/** One teacher request as shown in the admin area. */
export interface TeacherRequestSummary {
  id: string;
  createdAt: string;
  email: string;
  lang: string;
  mode: string;
  testTitle: string | null;
  reportId: string | null;
  reportOverall: number | null;
  status: "pending" | "scored";
  questions: TeacherQuestionSummary[];
  answers: TeacherRequestAnswer[];
  audio: TeacherAudioRef[];
  score: TeacherScore | null;
  scoredAt: string | null;
  emailSentAt: string | null;
  deleteAfter: string;
}

export interface CreateTeacherRequestInput {
  email: string;
  lang: "vi" | "en";
  mode: string;
  testTitle: string | null;
  reportId: string | null;
  report: Record<string, unknown>;
  answers: TeacherRequestAnswer[];
  audio: TeacherAudioRef[];
  clientId: string;
}

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_teacher_requests (
          id bigserial PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now(),
          email text NOT NULL,
          lang text NOT NULL,
          mode text NOT NULL,
          test_title text,
          report_id text,
          report jsonb,
          answers jsonb NOT NULL,
          audio jsonb NOT NULL,
          status text NOT NULL DEFAULT 'pending',
          teacher_overall numeric(3,1),
          teacher_criteria jsonb,
          teacher_feedback text,
          teacher_name text,
          scored_at timestamptz,
          email_sent_at timestamptz,
          delete_after timestamptz NOT NULL,
          client_hash text
        )
      `);
      await getPool().query(`
        CREATE INDEX IF NOT EXISTS sayready_teacher_requests_created_idx
        ON sayready_teacher_requests (created_at DESC)
      `);
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_teacher_uploads (
          object_key text PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now(),
          client_hash text NOT NULL,
          delete_after timestamptz NOT NULL,
          attached_at timestamptz,
          deleted_at timestamptz
        )
      `);
      await getPool().query(`
        CREATE INDEX IF NOT EXISTS sayready_teacher_uploads_delete_idx
        ON sayready_teacher_uploads (delete_after)
        WHERE deleted_at IS NULL
      `);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

/** One-way hash of the browser id; the raw id is never stored in Postgres. */
export function hashClientId(clientId: string): string {
  return createHash("sha256").update(`teacher:${clientId}`).digest("hex");
}

function retentionDate(from: Date = new Date()): Date {
  return new Date(from.getTime() + TEACHER_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

/** Records one uploaded recording so it can be deleted after 30 days. */
export async function recordTeacherUpload(
  key: string,
  clientId: string,
): Promise<void> {
  if (!hasDatabase()) {
    throw new TeacherStoreError("Teacher review is not available right now.", 503);
  }
  await ensureSchema();
  await getPool().query(
    `INSERT INTO sayready_teacher_uploads (object_key, client_hash, delete_after)
     VALUES ($1, $2, $3::timestamptz)
     ON CONFLICT (object_key) DO NOTHING`,
    [key, hashClientId(clientId), retentionDate().toISOString()],
  );
}

const SUMMARY_COLUMNS = `
  id, created_at, email, lang, mode, test_title, report_id,
  report->>'overall' AS report_overall,
  report->'questions' AS questions,
  answers, audio, status, teacher_overall, teacher_criteria,
  teacher_feedback, teacher_name, scored_at, email_sent_at, delete_after
`;

interface SummaryRow {
  id: string;
  created_at: Date;
  email: string;
  lang: string;
  mode: string;
  test_title: string | null;
  report_id: string | null;
  report_overall: string | number | null;
  questions: unknown;
  answers: unknown;
  audio: unknown;
  status: string;
  teacher_overall: string | number | null;
  teacher_criteria: unknown;
  teacher_feedback: string | null;
  teacher_name: string | null;
  scored_at: Date | null;
  email_sent_at: Date | null;
  delete_after: Date;
}

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function parseQuestions(value: unknown): TeacherQuestionSummary[] {
  if (!Array.isArray(value)) return [];
  const questions: TeacherQuestionSummary[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    if (typeof entry.id !== "string" || typeof entry.prompt !== "string") continue;
    questions.push({
      id: entry.id,
      part: typeof entry.part === "number" ? entry.part : 0,
      prompt: entry.prompt,
    });
  }
  return questions;
}

function parseAnswers(value: unknown): TeacherRequestAnswer[] {
  if (!Array.isArray(value)) return [];
  const answers: TeacherRequestAnswer[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    if (typeof entry.questionId !== "string" || typeof entry.transcript !== "string") {
      continue;
    }
    answers.push({
      questionId: entry.questionId,
      transcript: entry.transcript,
      source: typeof entry.source === "string" ? entry.source : "voice",
      durationSec: typeof entry.durationSec === "number" ? entry.durationSec : 0,
      stt: typeof entry.stt === "string" ? entry.stt : "",
    });
  }
  return answers;
}

function parseAudio(value: unknown): TeacherAudioRef[] {
  if (!Array.isArray(value)) return [];
  const audio: TeacherAudioRef[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    if (
      typeof entry.questionId !== "string" ||
      typeof entry.key !== "string" ||
      typeof entry.mime !== "string" ||
      typeof entry.sizeBytes !== "number"
    ) {
      continue;
    }
    audio.push({
      questionId: entry.questionId,
      key: entry.key,
      mime: entry.mime,
      sizeBytes: entry.sizeBytes,
      durationSec: typeof entry.durationSec === "number" ? entry.durationSec : 0,
    });
  }
  return audio;
}

function parseScore(row: SummaryRow): TeacherScore | null {
  if (row.status !== "scored" || row.teacher_overall === null) return null;
  const rawCriteria =
    row.teacher_criteria && typeof row.teacher_criteria === "object"
      ? (row.teacher_criteria as Record<string, unknown>)
      : {};
  const criteria = {} as Record<TeacherCriterionKey, number>;
  for (const key of TEACHER_CRITERIA) {
    const value = rawCriteria[key];
    criteria[key] = typeof value === "number" && Number.isFinite(value) ? value : 0;
  }
  return {
    overall: Number(row.teacher_overall),
    criteria,
    feedback: row.teacher_feedback ?? "",
    ...(row.teacher_name ? { teacherName: row.teacher_name } : {}),
  };
}

function mapSummary(row: SummaryRow): TeacherRequestSummary {
  return {
    id: String(row.id),
    createdAt: row.created_at.toISOString(),
    email: row.email,
    lang: row.lang,
    mode: row.mode,
    testTitle: row.test_title,
    reportId: row.report_id,
    reportOverall:
      row.report_overall === null ? null : Number(row.report_overall),
    status: row.status === "scored" ? "scored" : "pending",
    questions: parseQuestions(row.questions),
    answers: parseAnswers(row.answers),
    audio: parseAudio(row.audio),
    score: parseScore(row),
    scoredAt: toIso(row.scored_at),
    emailSentAt: toIso(row.email_sent_at),
    deleteAfter: row.delete_after.toISOString(),
  };
}

/**
 * Saves one teacher request. The recordings must be uploads made by the same
 * browser id. Their delete time moves to 30 days after the request.
 */
export async function createTeacherRequest(
  input: CreateTeacherRequestInput,
): Promise<string> {
  const pool = getPool();
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const clientHash = hashClientId(input.clientId);
    const keys = [...new Set(input.audio.map((item) => item.key))];
    const owned = await client.query<{ object_key: string }>(
      `SELECT object_key FROM sayready_teacher_uploads
       WHERE object_key = ANY($1::text[])
         AND client_hash = $2
         AND deleted_at IS NULL
       FOR UPDATE`,
      [keys, clientHash],
    );
    if (owned.rows.length !== keys.length) {
      throw new TeacherStoreError(
        "Some recordings were not found. Please record the answers again.",
        400,
      );
    }
    const deleteAfter = retentionDate();
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO sayready_teacher_requests
         (email, lang, mode, test_title, report_id, report, answers, audio, delete_after, client_hash)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9::timestamptz, $10)
       RETURNING id`,
      [
        input.email,
        input.lang,
        input.mode,
        input.testTitle,
        input.reportId,
        JSON.stringify(input.report),
        JSON.stringify(input.answers),
        JSON.stringify(input.audio),
        deleteAfter.toISOString(),
        clientHash,
      ],
    );
    await client.query(
      `UPDATE sayready_teacher_uploads
       SET attached_at = now(), delete_after = $2::timestamptz
       WHERE object_key = ANY($1::text[]) AND client_hash = $3`,
      [keys, deleteAfter.toISOString(), clientHash],
    );
    await client.query("COMMIT");
    const id = String(inserted.rows[0]?.id ?? "");
    if (!id) throw new TeacherStoreError("Could not save the request.", 500);
    return id;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** Lists recent teacher requests, newest first, for the admin area. */
export async function listTeacherRequests(
  limit = 100,
): Promise<TeacherRequestSummary[]> {
  if (!hasDatabase()) return [];
  await ensureSchema();
  const safeLimit = Math.min(200, Math.max(1, Math.round(limit)));
  const result = await getPool().query<SummaryRow>(
    `SELECT ${SUMMARY_COLUMNS}
     FROM sayready_teacher_requests
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit],
  );
  return result.rows.map(mapSummary);
}

/** Returns one teacher request, or null when it does not exist. */
export async function getTeacherRequest(
  id: string,
): Promise<TeacherRequestSummary | null> {
  if (!hasDatabase() || !/^\d{1,15}$/.test(id)) return null;
  await ensureSchema();
  const result = await getPool().query<SummaryRow>(
    `SELECT ${SUMMARY_COLUMNS}
     FROM sayready_teacher_requests
     WHERE id = $1`,
    [id],
  );
  const row = result.rows[0];
  return row ? mapSummary(row) : null;
}

/** Stores the teacher's bands and feedback, and marks the request scored. */
export async function saveTeacherScore(
  id: string,
  score: TeacherScore,
): Promise<TeacherRequestSummary | null> {
  if (!hasDatabase() || !/^\d{1,15}$/.test(id)) return null;
  await ensureSchema();
  const result = await getPool().query(
    `UPDATE sayready_teacher_requests
     SET status = 'scored',
         teacher_overall = $2,
         teacher_criteria = $3::jsonb,
         teacher_feedback = $4,
         teacher_name = $5,
         scored_at = now()
     WHERE id = $1`,
    [
      id,
      score.overall,
      JSON.stringify(score.criteria),
      score.feedback,
      score.teacherName ?? null,
    ],
  );
  if (result.rowCount === 0) return null;
  return getTeacherRequest(id);
}

/** Marks that the result email was sent for one request. */
export async function markTeacherEmailSent(id: string): Promise<void> {
  if (!hasDatabase() || !/^\d{1,15}$/.test(id)) return;
  await ensureSchema();
  await getPool().query(
    "UPDATE sayready_teacher_requests SET email_sent_at = now() WHERE id = $1",
    [id],
  );
}

/**
 * Deletes the recordings and teacher requests linked to one browser id.
 * Recordings are removed from storage first; a failed delete keeps its row
 * so the 30-day cleanup tries again.
 */
export async function deleteClientTeacherData(
  clientId: string,
): Promise<{ requests: number; recordings: number }> {
  if (!hasDatabase() || !clientId) return { requests: 0, recordings: 0 };
  await ensureSchema();
  const clientHash = hashClientId(clientId);
  const uploads = await getPool().query<{ object_key: string }>(
    `SELECT object_key FROM sayready_teacher_uploads
     WHERE client_hash = $1 AND deleted_at IS NULL`,
    [clientHash],
  );
  let recordings = 0;
  for (const row of uploads.rows) {
    const ok = await deleteTeacherAudioObject(row.object_key);
    if (!ok) continue;
    await getPool()
      .query(
        "UPDATE sayready_teacher_uploads SET deleted_at = now() WHERE object_key = $1",
        [row.object_key],
      )
      .catch(() => {});
    recordings += 1;
  }
  await getPool().query(
    "DELETE FROM sayready_teacher_uploads WHERE client_hash = $1 AND deleted_at IS NOT NULL",
    [clientHash],
  );
  const requests = await getPool().query(
    "DELETE FROM sayready_teacher_requests WHERE client_hash = $1",
    [clientHash],
  );
  return { requests: requests.rowCount ?? 0, recordings };
}

/**
 * Deletes recordings whose 30 days are over. Runs on normal site visits to
 * the teacher routes and the admin list. Returns how many were deleted.
 */
export async function purgeExpiredTeacherAudio(limit = 50): Promise<number> {
  if (!hasDatabase()) return 0;
  await ensureSchema();
  let deleted = 0;
  const result = await getPool().query<{ object_key: string }>(
    `SELECT object_key FROM sayready_teacher_uploads
     WHERE deleted_at IS NULL AND delete_after <= now()
     ORDER BY delete_after
     LIMIT $1`,
    [Math.max(1, Math.min(200, Math.round(limit)))],
  );
  for (const row of result.rows) {
    const ok = await deleteTeacherAudioObject(row.object_key);
    if (!ok) continue;
    await getPool()
      .query(
        "UPDATE sayready_teacher_uploads SET deleted_at = now() WHERE object_key = $1",
        [row.object_key],
      )
      .catch(() => {});
    deleted += 1;
  }
  return deleted;
}
