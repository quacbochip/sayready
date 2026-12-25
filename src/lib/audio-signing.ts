import { createHmac, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";

import type { AudioKind } from "@/lib/question-audio";

export type { AudioKind };

export const AUDIO_KINDS: readonly AudioKind[] = ["questions", "guides", "samples"];

const KEY_PATTERN = /^[0-9a-f]{16}$/;
const FILE_PATTERN = /^([0-9a-f]{16})\.mp3$/;
const SIGNATURE_PATTERN = /^[0-9a-f]{64}$/;
const EXPIRES_PATTERN = /^\d+$/;
const DEFAULT_TTL_SECONDS = 300;
const MIN_TTL_SECONDS = 30;
const MAX_TTL_SECONDS = 900;
const CLOCK_SKEW_SECONDS = 60;

/** True when the value is a folder name that holds MP3 files. */
export function isAudioKind(value: string): value is AudioKind {
  return (AUDIO_KINDS as readonly string[]).includes(value);
}

/** True when the value is a 16-char hex audio key. */
export function isAudioKey(value: string): boolean {
  return KEY_PATTERN.test(value);
}

/** Returns the key from an audio file name, or null when the name is not valid. */
export function audioKeyFromFile(file: string): string | null {
  const match = FILE_PATTERN.exec(file);
  return match ? match[1] : null;
}

/** Lifetime of one signed audio link in seconds. */
export function audioUrlTtlSeconds(): number {
  const parsed = Number(process.env.AUDIO_URL_TTL_SECONDS);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_TTL_SECONDS;
  return Math.min(MAX_TTL_SECONDS, Math.max(MIN_TTL_SECONDS, Math.floor(parsed)));
}

/** Absolute folder that holds the MP3 files for one kind. */
export function audioFolder(kind: AudioKind): string {
  return path.join(process.cwd(), "public", "audio", kind);
}

/** Absolute path of one MP3 file. Only call this with a valid key. */
export function audioFilePath(kind: AudioKind, key: string): string {
  return path.join(audioFolder(kind), `${key}.mp3`);
}

/** True when the MP3 file for this kind and key exists on disk. */
export function audioFileExists(kind: AudioKind, key: string): boolean {
  return existsSync(audioFilePath(kind, key));
}

function signingKey(): Buffer {
  const base =
    process.env.AUDIO_SIGNING_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "saythi-local-audio-signing";
  return createHmac("sha256", base).update("saythi:audio-url:v1").digest();
}

function signature(kind: AudioKind, key: string, expiresAt: number): string {
  return createHmac("sha256", signingKey())
    .update(`${kind}/${key}.mp3\n${expiresAt}`)
    .digest("hex");
}

/** Builds a short-lived signed link for one audio file. */
export function signAudioUrl(
  kind: AudioKind,
  key: string,
  expiresAt: number,
): string {
  const sig = signature(kind, key, expiresAt);
  return `/api/audio/${kind}/${key}.mp3?exp=${expiresAt}&sig=${sig}`;
}

/**
 * Checks a signed audio link. The kind, file name, expiry and signature must
 * all be valid. The expiry must be in the future and not far in the future.
 */
export function verifyAudioToken(input: {
  kind: string;
  file: string;
  exp: string | null;
  sig: string | null;
  now?: number;
}): boolean {
  const { kind, file, exp, sig } = input;
  const now = input.now ?? Math.floor(Date.now() / 1000);
  if (!isAudioKind(kind)) return false;
  const key = audioKeyFromFile(file);
  if (!key) return false;
  if (!exp || !EXPIRES_PATTERN.test(exp)) return false;
  if (!sig || !SIGNATURE_PATTERN.test(sig)) return false;
  const expiresAt = Number(exp);
  if (!Number.isSafeInteger(expiresAt)) return false;
  if (expiresAt <= now) return false;
  if (expiresAt > now + MAX_TTL_SECONDS + CLOCK_SKEW_SECONDS) return false;
  const expected = Buffer.from(signature(kind, key, expiresAt), "hex");
  const actual = Buffer.from(sig, "hex");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}
