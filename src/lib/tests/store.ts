import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

import { getPool, hasDatabase } from "@/lib/db";

import {
  BUILTIN_SEED_VERSION,
  applyBuiltinDefaults,
  createBuiltInTests,
} from "./builtinTests";
import type { PracticeTest } from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "tests.json");
const VERSION_FILE = path.join(DATA_DIR, ".builtin-version");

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
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_meta (
          key text PRIMARY KEY,
          value text NOT NULL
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

/** Adds new built-in tests once per database, without touching admin edits. */
async function seedDatabaseOnce(): Promise<void> {
  const result = await getPool().query<{ value: string }>(
    "SELECT value FROM sayready_meta WHERE key = $1",
    ["builtin_tests_version"],
  );
  const current = Number(result.rows[0]?.value ?? "0");
  if (current >= Number(BUILTIN_SEED_VERSION)) return;

  for (const seed of createBuiltInTests()) {
    await getPool().query(
      `INSERT INTO sayready_tests (id, data) VALUES ($1, $2::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [seed.id, JSON.stringify(seed)],
    );
  }
  await getPool().query(
    `INSERT INTO sayready_meta (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    ["builtin_tests_version", BUILTIN_SEED_VERSION],
  );
}

async function readSeedVersion(): Promise<number> {
  try {
    const raw = (await fs.readFile(VERSION_FILE, "utf8")).trim();
    return Number(raw) || 0;
  } catch {
    return 0;
  }
}

async function writeSeedVersion(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(VERSION_FILE, BUILTIN_SEED_VERSION, "utf8");
  } catch {
    // A read-only host can seed again on the next start.
  }
}

/** Adds built-in tests that are not in the file yet, without touching edits. */
function mergeBuiltInTests(stored: PracticeTest[]): PracticeTest[] {
  const existing = new Set(stored.map((test) => test.id));
  const added = createBuiltInTests().filter((test) => !existing.has(test.id));
  return added.length > 0 ? [...stored, ...added] : stored;
}

/** True when the file holds only the old single default test. */
function isLegacyFileSeed(tests: PracticeTest[]): boolean {
  return tests.length === 1 && tests[0]?.id === "default";
}

/** Adds the new built-in tests to a legacy file and keeps edits to the old default test. */
function upgradeLegacyFileTests(legacy: PracticeTest): PracticeTest[] {
  const seeded = createBuiltInTests(legacy.createdAt);
  return [legacy, ...seeded.filter((test) => test.id !== legacy.id)];
}

/** Lists every test, including hidden ones. Seeds the built-in tests on first use. */
export async function listTests(): Promise<PracticeTest[]> {
  if (hasDatabase()) {
    await ensureSchema();
    await seedDatabaseOnce();
    const result = await getPool().query<{ data: PracticeTest }>(
      "SELECT data FROM sayready_tests ORDER BY created_at ASC",
    );
    return result.rows
      .map((row) => row.data)
      .filter(isStoredTest)
      .map(applyBuiltinDefaults);
  }

  const stored = await readFileTests();
  if (stored !== null) {
    // Upgrade the old local file once so the new built-in tests show up.
    const upgraded = isLegacyFileSeed(stored)
      ? upgradeLegacyFileTests(stored[0])
      : (await readSeedVersion()) < Number(BUILTIN_SEED_VERSION)
        ? mergeBuiltInTests(stored)
        : stored;
    if (upgraded !== stored) {
      try {
        await writeFileTests(upgraded);
        await writeSeedVersion();
      } catch {
        // Read-only hosts still serve the tests from memory.
      }
    }
    return upgraded.map(applyBuiltinDefaults);
  }

  const seed = createBuiltInTests();
  try {
    await writeFileTests(seed);
    await writeSeedVersion();
  } catch {
    // Read-only hosts still serve the built-in tests until a database is set.
  }
  return seed;
}

/** Finds one test by id, or null when it does not exist. */
export async function getTest(id: string): Promise<PracticeTest | null> {
  if (hasDatabase()) {
    await ensureSchema();
    await seedDatabaseOnce();
    const result = await getPool().query<{ data: PracticeTest }>(
      "SELECT data FROM sayready_tests WHERE id = $1",
      [id],
    );
    const found = result.rows[0]?.data;
    return isStoredTest(found) ? applyBuiltinDefaults(found) : null;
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

  const stored = await readFileTests();
  const tests =
    stored === null
      ? createBuiltInTests()
      : isLegacyFileSeed(stored)
        ? upgradeLegacyFileTests(stored[0])
        : stored;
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
