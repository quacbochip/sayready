import { speechText } from "@/lib/speech-text";

/** Folder name of one group of MP3 files under public/audio. */
export type AudioKind = "questions" | "guides" | "samples";

function fnv1a32(bytes: Uint8Array, seed: number): number {
  let hash = seed >>> 0;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Stable file key for one spoken question text: two FNV-1a 32-bit hashes
 * with different seeds, as 16 hex chars. The browser and the scripts use the
 * same function, so the same text always gives the same key.
 */
export function questionAudioKey(text: string): string {
  const bytes = new TextEncoder().encode(text.trim());
  const first = fnv1a32(bytes, 0x811c9dc5);
  const second = fnv1a32(bytes, 0x050c5d1f);
  return (
    first.toString(16).padStart(8, "0") + second.toString(16).padStart(8, "0")
  );
}

/** Static file path of the pre-made examiner MP3 for one spoken text. */
export function questionAudioPath(text: string): string {
  return `/audio/questions/${questionAudioKey(text)}.mp3`;
}

/** Stable file key for one guide conversation (question and answer text). */
export function guideAudioKey(question: string, answer: string): string {
  const spoken = `${speechText(question).trim()}\n${speechText(answer).trim()}`;
  return questionAudioKey(spoken);
}

/** Static file path of the pre-made guide conversation MP3. */
export function guideAudioPath(question: string, answer: string): string {
  return `/audio/guides/${guideAudioKey(question, answer)}.mp3`;
}
