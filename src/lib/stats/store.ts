import "server-only";

import { getPool, hasDatabase } from "@/lib/db";

const VISITS_KEY = "site_visits";

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_counters (
          key text PRIMARY KEY,
          value bigint NOT NULL DEFAULT 0
        )
      `);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

/** Adds one site visit. Does nothing without a database. */
export async function recordSiteVisit(): Promise<void> {
  if (!hasDatabase()) return;
  await ensureSchema();
  await getPool().query(
    `INSERT INTO sayready_counters (key, value) VALUES ($1, 1)
     ON CONFLICT (key) DO UPDATE SET value = sayready_counters.value + 1`,
    [VISITS_KEY],
  );
}

/** Returns the saved number of site visits. Returns 0 without a database. */
export async function getSiteVisits(): Promise<number> {
  if (!hasDatabase()) return 0;
  await ensureSchema();
  const result = await getPool().query<{ value: string | number }>(
    "SELECT value FROM sayready_counters WHERE key = $1",
    [VISITS_KEY],
  );
  return Number(result.rows[0]?.value ?? 0);
}
