import type { Question } from "@/lib/questions";
import {
  isSampleBandAnswerList,
  normalizeSampleInput,
  sampleQuestionKey,
  type SampleBandAnswer,
  type SampleQuestionInput,
} from "@/lib/sample-answers/key";
import { turnstileHeaders } from "@/lib/turnstile/client";

const STORAGE_PREFIX = "saythi:v1:samples:";

/** Converts one test question into a sample answer request input. */
export function toSampleInput(question: Question): SampleQuestionInput | null {
  return normalizeSampleInput({
    prompt: question.prompt,
    part: question.part,
    bullets: question.bullets ?? [],
  });
}

/** Reads saved sample answers for one question from this browser. */
export function readCachedSamples(
  input: SampleQuestionInput,
): SampleBandAnswer[] | null {
  try {
    const raw = window.localStorage.getItem(
      `${STORAGE_PREFIX}${sampleQuestionKey(input)}`,
    );
    if (!raw) return null;
    const examples = JSON.parse(raw) as unknown;
    return isSampleBandAnswerList(examples) ? examples : null;
  } catch {
    return null;
  }
}

/**
 * Loads band 5 to 9 sample answers for one question.
 * Uses the browser cache first, then POST /api/sample-answers.
 */
export async function fetchSampleAnswers(
  input: SampleQuestionInput,
): Promise<SampleBandAnswer[]> {
  const cached = readCachedSamples(input);
  if (cached) return cached;
  const bot = await turnstileHeaders("sample_answers");
  const response = await fetch("/api/sample-answers", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...bot },
    body: JSON.stringify(input),
  });
  const data = (await response.json().catch(() => null)) as {
    examples?: unknown;
  } | null;
  if (!response.ok || !isSampleBandAnswerList(data?.examples)) {
    throw new Error("sample_failed");
  }
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${sampleQuestionKey(input)}`,
      JSON.stringify(data.examples),
    );
  } catch {
    // Private mode or full storage: the answers still show for this visit.
  }
  return data.examples;
}
