import "server-only";

import { getPool, hasDatabase } from "@/lib/db";

const MAX_MEMORY_ENTRIES = 200;

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_audio_cache (
          key text PRIMARY KEY,
          content_type text NOT NULL,
          audio bytea NOT NULL,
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

// Used when no database is configured (local development or read-only hosts).
const memoryCache = new Map<string, Uint8Array>();

/** Returns cached MP3 bytes for a key, or null when nothing is cached. */
export async function readCachedAudio(key: string): Promise<Uint8Array | null> {
  if (hasDatabase()) {
    try {
      await ensureSchema();
      const result = await getPool().query<{ audio: Buffer }>(
        "SELECT audio FROM sayready_audio_cache WHERE key = $1",
        [key],
      );
      const row = result.rows[0];
      return row?.audio ? new Uint8Array(row.audio) : null;
    } catch (error) {
      console.error(
        "Audio cache read failed.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  }
  return memoryCache.get(key) ?? null;
}

/** Saves MP3 bytes for a key. Errors never throw to the caller. */
export async function writeCachedAudio(
  key: string,
  contentType: string,
  audio: Uint8Array,
): Promise<void> {
  if (hasDatabase()) {
    try {
      await ensureSchema();
      await getPool().query(
        `INSERT INTO sayready_audio_cache (key, content_type, audio)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO NOTHING`,
        [key, contentType, Buffer.from(audio)],
      );
      return;
    } catch (error) {
      console.error(
        "Audio cache write failed.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  }
  if (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, audio);
}
