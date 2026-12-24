import "server-only";

import { createHash } from "node:crypto";

import { examinerText } from "@/lib/examiner-text";
import { getTest } from "@/lib/tests/store";

import { readCachedAudio, writeCachedAudio } from "./cache";
import { questionVoiceModel, synthesizeMp3 } from "./provider";

export const QUESTION_AUDIO_CONTENT_TYPE = "audio/mpeg";

/** Cache key for one spoken text and voice. An edit to the text makes a new key. */
export function audioCacheKey(text: string, model: string): string {
  return createHash("sha256")
    .update(`${model}\n${text}`)
    .digest("hex")
    .slice(0, 40);
}

/** Returns the spoken text for one question, or null when it does not exist. */
export async function getQuestionText(
  testId: string,
  questionId: string,
): Promise<string | null> {
  const test = await getTest(testId);
  if (!test) return null;
  const question = test.questions.find((item) => item.id === questionId);
  if (!question) return null;
  const text = examinerText(question).trim();
  return text || null;
}

// One speech call at a time per text, so two requests do not pay twice.
const pending = new Map<string, Promise<Uint8Array | null>>();

/**
 * Returns MP3 bytes for a spoken text from the server cache.
 * On a cache miss it creates the MP3 once and saves it in the cache.
 * Returns null when the provider is off or fails.
 */
export async function getAudioForText(
  text: string,
): Promise<Uint8Array | null> {
  const model = questionVoiceModel();
  const key = audioCacheKey(text, model);
  const cached = await readCachedAudio(key);
  if (cached) return cached;
  const current = pending.get(key);
  if (current) return current;
  const task = (async () => {
    const audio = await synthesizeMp3(text, model);
    if (audio) {
      await writeCachedAudio(key, QUESTION_AUDIO_CONTENT_TYPE, audio);
    }
    return audio;
  })().finally(() => {
    pending.delete(key);
  });
  pending.set(key, task);
  return task;
}

/** Returns cached examiner audio for one test question, or null. */
export async function getQuestionAudio(
  testId: string,
  questionId: string,
): Promise<{ audio: Uint8Array; contentType: string } | null> {
  const text = await getQuestionText(testId, questionId);
  if (!text) return null;
  const audio = await getAudioForText(text);
  return audio ? { audio, contentType: QUESTION_AUDIO_CONTENT_TYPE } : null;
}
