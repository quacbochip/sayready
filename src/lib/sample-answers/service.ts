import "server-only";

import { requestAssessment } from "@/lib/ai/baseten-client";
import { isRecord } from "@/lib/ai/guards";
import { getPool, hasDatabase } from "@/lib/db";

import {
  SAMPLE_BANDS,
  isSampleBandAnswerList,
  sampleQuestionKey,
  type SampleBandAnswer,
  type SampleQuestionInput,
} from "./key";

const SYSTEM_PROMPT = `You are an experienced IELTS Speaking coach. For one speaking question, write five model answers for learners: one at Band 5, one at Band 6, one at Band 7, one at Band 8 and one at Band 9.

Rules:
- Each answer must answer the question directly in natural spoken English, as a candidate would say it in the test.
- Bands 6 to 9 must be grammatically correct. Band 5 can have small grammar slips, but the meaning must always be clear. Show the band difference with range of vocabulary, precision, natural linking and how fully the answer is developed.
- Band 5: simple everyday words; short sentences; basic linking such as and, but, because; ideas are clear but not developed much.
- Band 6: simple, clear ideas; basic linking words; common everyday vocabulary; short sentences.
- Band 7: good range; some less common words; clear development with reasons and examples.
- Band 8: wide range; precise and natural word choice; fluent linking; well-developed ideas.
- Band 9: fully natural and idiomatic; precise nuance; complete and effortless development, but it must still sound like speech, not an essay.
- Do not put labels such as "Band 6" or any notes inside the answer text. Write only the words the candidate says.
- Length: Part 1 about 35 to 70 words. Part 2 about 120 to 190 words and cover every cue-card bullet. Part 3 about 60 to 100 words.
- Use the same person, place and details in all five answers, so learners can compare them.
- Do not mention IELTS, an official exam, Cambridge, or real test questions. These are original practice examples.
- If the question is a Part 2 cue card, the answer must cover each bullet.
- Keep the texts plain: no emojis, no stage directions, no quotation marks around the whole answer.

Return only a JSON object with this exact shape:
{
  "answers": [
    {"band": 5, "text": "..."},
    {"band": 6, "text": "..."},
    {"band": 7, "text": "..."},
    {"band": 8, "text": "..."},
    {"band": 9, "text": "..."}
  ]
}`;

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["answers"],
  properties: {
    answers: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["band", "text"],
        properties: {
          band: { type: "number", enum: [5, 6, 7, 8, 9] },
          text: { type: "string" },
        },
      },
    },
  },
} as const;

let schemaReady: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS sayready_sample_answers (
          cache_key text PRIMARY KEY,
          examples jsonb NOT NULL,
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

/** Returns cached sample answers for one question, or null on a cache miss. */
export async function getCachedSampleAnswers(
  key: string,
): Promise<SampleBandAnswer[] | null> {
  if (!hasDatabase()) return null;
  try {
    await ensureSchema();
    const result = await getPool().query<{ examples: unknown }>(
      "SELECT examples FROM sayready_sample_answers WHERE cache_key = $1",
      [key],
    );
    const examples = result.rows[0]?.examples;
    return isSampleBandAnswerList(examples) ? examples : null;
  } catch (error) {
    console.error(
      "Sample answer cache read failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return null;
  }
}

async function saveCachedSampleAnswers(
  key: string,
  examples: SampleBandAnswer[],
): Promise<void> {
  if (!hasDatabase()) return;
  try {
    await ensureSchema();
    await getPool().query(
      `INSERT INTO sayready_sample_answers (cache_key, examples)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (cache_key) DO UPDATE
       SET examples = EXCLUDED.examples, created_at = now()`,
      [key, JSON.stringify(examples)],
    );
  } catch (error) {
    console.error(
      "Sample answer cache write failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
  }
}

/** Checks the AI reply and returns one answer for each band, in order. */
function normalizeSampleAnswers(raw: unknown): SampleBandAnswer[] {
  const replies =
    isRecord(raw) && Array.isArray(raw.answers) ? raw.answers : [];
  return SAMPLE_BANDS.map((band) => {
    const found = replies.find(
      (item) =>
        isRecord(item) &&
        Number(item.band) === band &&
        typeof item.text === "string",
    ) as { text: string } | undefined;
    const text = found ? found.text.replace(/\s+/g, " ").trim() : "";
    if (!text || text.length > 1600) {
      throw new Error(`Sample answers are missing band ${band}.`);
    }
    return { band, text };
  });
}

/** Writes band 5 to 9 sample answers for one question and caches the result. */
export async function generateSampleAnswers(
  input: SampleQuestionInput,
): Promise<SampleBandAnswer[]> {
  const payload = JSON.stringify({
    part: input.part,
    question: input.prompt,
    ...(input.bullets.length > 0 ? { cueCardBullets: input.bullets } : {}),
  });
  const raw = await requestAssessment(
    payload,
    {
      type: "json_schema",
      json_schema: {
        name: "ielts_band_sample_answers",
        description:
          "Five model spoken answers for one question, one at each band from 5 to 9.",
        strict: true,
        schema: RESPONSE_SCHEMA,
      },
    },
    SYSTEM_PROMPT,
  );
  const examples = normalizeSampleAnswers(raw);
  await saveCachedSampleAnswers(sampleQuestionKey(input), examples);
  return examples;
}
