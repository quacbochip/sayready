import "server-only";

import { createHash } from "node:crypto";

import { getPool, hasDatabase } from "@/lib/db";

/** Result of one rate-limit check. */
export interface LimitResult {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
}

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_rate_limits (
          key text PRIMARY KEY,
          count integer NOT NULL,
          expires_at timestamptz NOT NULL
        )
      `);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

// Used when no database is configured (local development or read-only hosts).
const memoryCounters = new Map<string, number>();

function consumeInMemory(key: string, limit: number): LimitResult {
  const used = (memoryCounters.get(key) ?? 0) + 1;
  memoryCounters.set(key, used);
  // Keep the map small on long-running servers.
  if (memoryCounters.size > 5000) {
    const firstKey = memoryCounters.keys().next().value;
    if (firstKey) memoryCounters.delete(firstKey);
  }
  return {
    allowed: used <= limit,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

function limitKey(
  scope: string,
  identifier: string,
  now: Date,
): { key: string; monthly: boolean } {
  const monthly = scope.endsWith("monthly");
  const hourly = scope.endsWith("hourly");
  const period = monthly
    ? now.toISOString().slice(0, 7)
    : hourly
      ? now.toISOString().slice(0, 13)
      : now.toISOString().slice(0, 10);
  const idHash = createHash("sha256")
    .update(`${scope}:${identifier}`)
    .digest("hex")
    .slice(0, 24);
  return { key: `${scope}:${period}:${idHash}`, monthly };
}

/**
 * Counts one request for a scope and identifier in the current hour, day or month.
 * Scopes ending in "hourly" use an hour bucket, "monthly" a month bucket, and
 * all other scopes a day bucket. Counters are stored in Postgres when
 * DATABASE_URL is set, otherwise in memory.
 */
export async function consumeLimit(
  scope: string,
  identifier: string,
  limit: number,
): Promise<LimitResult> {
  const safeLimit = Math.max(1, Math.round(limit));
  const now = new Date();
  const { key, monthly } = limitKey(scope, identifier, now);

  if (hasDatabase()) {
    try {
      await ensureSchema();
      const expiresAt = new Date(
        now.getTime() + (monthly ? 40 : 3) * 24 * 60 * 60 * 1000,
      );
      const result = await getPool().query<{ count: number }>(
        `INSERT INTO sayready_rate_limits (key, count, expires_at)
         VALUES ($1, 1, $2::timestamptz)
         ON CONFLICT (key) DO UPDATE SET count = sayready_rate_limits.count + 1
         RETURNING count`,
        [key, expiresAt.toISOString()],
      );
      if (Math.random() < 0.01) {
        void getPool()
          .query("DELETE FROM sayready_rate_limits WHERE expires_at < now()")
          .catch(() => {});
      }
      const used = result.rows[0]?.count ?? 1;
      return {
        allowed: used <= safeLimit,
        used,
        limit: safeLimit,
        remaining: Math.max(0, safeLimit - used),
      };
    } catch (error) {
      console.error(
        "Rate limit store failed; using memory counters.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  }

  return consumeInMemory(key, safeLimit);
}

/**
 * Reads a counter for the current hour, day or month without counting a
 * request. Used to check how many tests a device already started today.
 */
export async function peekLimit(
  scope: string,
  identifier: string,
): Promise<number> {
  const { key } = limitKey(scope, identifier, new Date());
  if (hasDatabase()) {
    try {
      await ensureSchema();
      const result = await getPool().query<{ count: number }>(
        "SELECT count FROM sayready_rate_limits WHERE key = $1",
        [key],
      );
      return Number(result.rows[0]?.count ?? 0);
    } catch (error) {
      console.error(
        "Rate limit store failed; using memory counters.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  }
  return memoryCounters.get(key) ?? 0;
}

function envLimit(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function hourlyAssessLimit(): number {
  return envLimit("HOURLY_ASSESS_LIMIT", 3);
}

export function dailyAssessLimit(): number {
  return envLimit("DAILY_ASSESS_LIMIT", 10);
}

export function deviceDailyAssessLimit(): number {
  return envLimit("DEVICE_DAILY_ASSESS_LIMIT", 10);
}

export function dailyTranscribeLimit(): number {
  return envLimit("DAILY_TRANSCRIBE_LIMIT", 200);
}

export function hourlyVisitLimit(): number {
  return envLimit("HOURLY_VISIT_LIMIT", 10);
}

export function hourlySampleLimit(): number {
  return envLimit("HOURLY_SAMPLE_LIMIT", 5);
}

export function dailySampleLimit(): number {
  return envLimit("DAILY_SAMPLE_LIMIT", 15);
}

export function dailySampleCallCap(): number {
  return envLimit("SAMPLE_DAILY_CALL_CAP", 60);
}

export function dailyAiCallCap(): number {
  return envLimit("AI_DAILY_CALL_CAP", 200);
}

export function monthlyAiCallCap(): number {
  return envLimit("AI_MONTHLY_CALL_CAP", 2000);
}

/** Returns a stable client key from proxy headers for rate limiting. */
export function clientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
