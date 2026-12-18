import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

import { getPool, hasDatabase } from "@/lib/db";

import { createDefaultTest, type PracticeTest } from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "tests.json");

/** Error raised when the test store cannot be read or written. */
export class TestStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TestStoreError";
  }
}

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_tests (
          id text PRIMARY KEY,
          data jsonb NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

function isStoredTest(value: unknown): value is PracticeTest {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PracticeTest).id === "string" &&
    typeof (value as PracticeTest).title === "string" &&
    Array.isArray((value as PracticeTest).questions)
  );
}

async function readFileTests(): Promise<PracticeTest[] | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(isStoredTest);
  } catch {
    return null;
  }
}

async function writeFileTests(tests: PracticeTest[]): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(tests, null, 2), "utf8");
  } catch {
    throw new TestStoreError(
      "This server cannot save test changes. Add a database connection (DATABASE_URL) to save tests online.",
    );
  }
}

async function seedDatabase(): Promise<void> {
  const seed = createDefaultTest();
  await getPool().query(
    `INSERT INTO sayready_tests (id, data) VALUES ($1, $2::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [seed.id, JSON.stringify(seed)],
  );
}

/** Lists every test, including hidden ones. Seeds the default test on first use. */
export async function listTests(): Promise<PracticeTest[]> {
  if (hasDatabase()) {
    await ensureSchema();
    const result = await getPool().query<{ data: PracticeTest }>(
      "SELECT data FROM sayready_tests ORDER BY created_at ASC",
    );
    if (result.rows.length === 0) {
      await seedDatabase();
      return [createDefaultTest()];
    }
    return result.rows.map((row) => row.data).filter(isStoredTest);
  }

  const stored = await readFileTests();
  if (stored !== null) return stored;

  const seed = [createDefaultTest()];
  try {
    await writeFileTests(seed);
  } catch {
    // Read-only hosts still serve the built-in test until a database is set.
  }
  return seed;
}

/** Finds one test by id, or null when it does not exist. */
export async function getTest(id: string): Promise<PracticeTest | null> {
  if (hasDatabase()) {
    await ensureSchema();
    const result = await getPool().query<{ data: PracticeTest }>(
      "SELECT data FROM sayready_tests WHERE id = $1",
      [id],
    );
    if (result.rows[0] && isStoredTest(result.rows[0].data)) {
      return result.rows[0].data;
    }
    const all = await listTests();
    return all.find((test) => test.id === id) ?? null;
  }
  const tests = await listTests();
  return tests.find((test) => test.id === id) ?? null;
}

/** Creates or replaces one test. */
export async function saveTest(test: PracticeTest): Promise<void> {
  if (hasDatabase()) {
    await ensureSchema();
    await getPool().query(
      `INSERT INTO sayready_tests (id, data) VALUES ($1, $2::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [test.id, JSON.stringify(test)],
    );
    return;
  }

  const tests = (await readFileTests()) ?? [createDefaultTest()];
  const index = tests.findIndex((item) => item.id === test.id);
  if (index >= 0) tests[index] = test;
  else tests.push(test);
  await writeFileTests(tests);
}

/** Removes one test by id. */
export async function deleteTest(id: string): Promise<boolean> {
  if (hasDatabase()) {
    await ensureSchema();
    const result = await getPool().query(
      "DELETE FROM sayready_tests WHERE id = $1",
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }

  const tests = await readFileTests();
  if (tests === null) return false;
  const next = tests.filter((item) => item.id !== id);
  if (next.length === tests.length) return false;
  await writeFileTests(next);
  return true;
}
