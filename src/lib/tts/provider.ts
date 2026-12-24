/** Deepgram text-to-speech calls for the cached examiner voice. */

const DEEPGRAM_SPEAK_URL = "https://api.deepgram.com/v1/speak";
const REQUEST_TIMEOUT_MS = 15_000;

/** British English examiner voice. */
export const DEFAULT_QUESTION_VOICE = "aura-2-pandora-en";

/** Returns the voice model for question audio. */
export function questionVoiceModel(): string {
  return process.env.QUESTION_VOICE_MODEL?.trim() || DEFAULT_QUESTION_VOICE;
}

/** Returns true when a speech provider key is configured. */
export function hasSpeechProvider(): boolean {
  return Boolean(process.env.DEEPGRAM_API_KEY?.trim());
}

/**
 * Converts text to MP3 bytes with Deepgram.
 * Returns null when no key is set or the call fails. Never throws.
 */
export async function synthesizeMp3(
  text: string,
  model: string,
): Promise<Uint8Array | null> {
  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();
  if (!apiKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const query = new URLSearchParams({ model, encoding: "mp3" });
    const response = await fetch(`${DEEPGRAM_SPEAK_URL}?${query}`, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error("Speech provider failed.", response.status);
      return null;
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.byteLength > 0 ? bytes : null;
  } catch (error) {
    console.error(
      "Speech provider failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}
