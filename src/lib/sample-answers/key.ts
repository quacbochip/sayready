/** Shared types and helpers for the band sample answers feature. */

export type SamplePart = 1 | 2 | 3;

/** Bands for which a sample answer is written. */
export const SAMPLE_BANDS = [5, 6, 7, 8, 9] as const;

/** One sample answer row shown on the report. */
export interface SampleBandAnswer {
  band: number;
  text: string;
}

/** Normalized question used to generate and cache sample answers. */
export interface SampleQuestionInput {
  prompt: string;
  part: SamplePart;
  bullets: string[];
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * Validates and normalizes a question for sample answer generation.
 * Returns null when the input is not a usable question.
 */
export function normalizeSampleInput(input: {
  prompt?: unknown;
  part?: unknown;
  bullets?: unknown;
}): SampleQuestionInput | null {
  const prompt = cleanText(input.prompt, 600);
  if (prompt.length < 4) return null;
  const part = input.part;
  if (part !== 1 && part !== 2 && part !== 3) return null;
  const bullets: string[] = [];
  if (Array.isArray(input.bullets)) {
    for (const item of input.bullets.slice(0, 8)) {
      const bullet = cleanText(item, 200);
      if (bullet) bullets.push(bullet);
    }
  }
  return { prompt, part, bullets };
}

/** Short stable cache key for one question (FNV-1a hash plus length). */
export function sampleQuestionKey(input: SampleQuestionInput): string {
  const text = `Part ${input.part}\n${input.prompt}\n${input.bullets.join("; ")}`;
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `s${hash.toString(16)}-${text.length}`;
}

/** True when the value is a complete band 5 to 9 sample answer list. */
export function isSampleBandAnswerList(
  value: unknown,
): value is SampleBandAnswer[] {
  if (!Array.isArray(value) || value.length !== SAMPLE_BANDS.length) {
    return false;
  }
  const bands = new Set<number>();
  for (const item of value) {
    if (typeof item !== "object" || item === null) return false;
    const entry = item as { band?: unknown; text?: unknown };
    if (
      typeof entry.text !== "string" ||
      !entry.text.trim() ||
      !(SAMPLE_BANDS as readonly number[]).includes(entry.band as number)
    ) {
      return false;
    }
    bands.add(entry.band as number);
  }
  return bands.size === SAMPLE_BANDS.length;
}
