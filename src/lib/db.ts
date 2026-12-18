import "server-only";

import { Pool } from "pg";

/** Returns true when a Postgres connection string is configured. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

let pool: Pool | null = null;

/** Returns the shared Postgres pool used by the test store and rate limits. */
export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL as string;
    const needsSsl =
      !/localhost|127\.0\.0\.1|sslmode=disable/i.test(connectionString);
    pool = new Pool({
      connectionString,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 3,
    });
  }
  return pool;
}
