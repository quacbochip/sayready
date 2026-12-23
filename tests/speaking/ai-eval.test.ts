import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { getQuestionsForMode } from "@/lib/questions";
import { averageBand } from "@/lib/report-utils";
import { buildPracticeReport } from "@/lib/scoring";
import type { AnswerRecord, CriterionKey, Report } from "@/lib/types";
import {
  DEFAULT_AI_RUNS,
  createAiCaseScorer,
  fallbackFor,
  runAiEvaluation,
  summarizeAiRuns,
  type AiScoreMeta,
  type CaseAiScorer,
  type ScoredWithAi,
} from "../../eval/speaking/ai-eval";
import {
  validateSpeakingCase,
  type SpeakingCase,
} from "../../eval/speaking/case-schema";
import starterSpoken from "../../eval/speaking/cases/starter-quick-spoken.json";
import starterTyped from "../../eval/speaking/cases/starter-quick-typed.json";
import { createMockChatFetch } from "../../eval/speaking/mock-provider";

// The AI modules import "server-only", which throws outside a server bundle.
// Mock that marker before loading them. All providers in these tests are
// local mocks: no network call and no AI call is made.
mock.module("server-only", () => ({}));
const { assessWithAiDetailed } = await import("@/lib/ai");

const ENV_KEYS = [
  "GROQ_API_KEY",
  "GROK_API_KEY",
  "GEMINI_API_KEY",
  "BASETEN_API_KEY",
  "GROQ_API_URL",
  "GEMINI_API_URL",
  "BASETEN_API_URL",
  "GROQ_MODEL_ID",
  "GEMINI_MODEL_ID",
  "BASETEN_MODEL_ID",
];

const originalFetch = globalThis.fetch;
const originalWarn = console.warn;
const originalError = console.error;
let savedEnv: Record<string, string | undefined> = {};

beforeEach(() => {
  savedEnv = {};
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  console.warn = () => {};
  console.error = () => {};
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
  globalThis.fetch = originalFetch;
  console.warn = originalWarn;
  console.error = originalError;
});

function validate(raw: unknown): SpeakingCase {
  const result = validateSpeakingCase(raw);
  if (!result.ok) throw new Error(result.errors.join("; "));
  return result.value;
}

const TYPED_CASE = validate(starterTyped);
const SPOKEN_CASE = validate(starterSpoken);
const CONTEXT = {
  testId: "default",
  testTitle: "Everyday life, skills and learning",
  questions: getQuestionsForMode("quick"),
  lang: "en" as const,
};

function realScorer() {
  return createAiCaseScorer({
    assessDetailed: assessWithAiDetailed,
    buildLocalReport: buildPracticeReport,
    contextFor: () => CONTEXT,
  });
}

function meta(overrides: Partial<AiScoreMeta> = {}): AiScoreMeta {
  return {
    provider: "mock",
    model: "mock-model",
    schemaFallback: false,
    providerFallback: false,
    ...overrides,
  };
}

function buildReport(
  bands: Partial<Record<CriterionKey, number | null>>,
  source: Report["source"] = "ai",
): Report {
  const base = buildPracticeReport("quick", TYPED_CASE.answers, undefined, CONTEXT);
  const criteria = base.criteria.map((criterion) => ({
    ...criterion,
    band:
      criterion.key in bands ? bands[criterion.key] ?? null : criterion.band,
  }));
  return {
    ...base,
    source,
    criteria,
    overall: averageBand(criteria.map((criterion) => criterion.band)),
  };
}

describe("AI evaluation runner (mocked provider)", () => {
  test("calls the existing scorer 3 times per case and records provider, model and latency", async () => {
    process.env.GROQ_API_KEY = "test-key";
    globalThis.fetch = createMockChatFetch({
      delayMs: 5,
    }) as unknown as typeof fetch;

    const records = await runAiEvaluation([TYPED_CASE, SPOKEN_CASE], realScorer());

    expect(records).toHaveLength(2 * DEFAULT_AI_RUNS);
    const typed = records.filter((record) => record.caseId === TYPED_CASE.id);
    const spoken = records.filter((record) => record.caseId === SPOKEN_CASE.id);
    expect(typed.map((record) => record.run)).toEqual([1, 2, 3]);
    expect(spoken.map((record) => record.run)).toEqual([1, 2, 3]);

    for (const record of records) {
      expect(record.source).toBe("ai");
      expect(record.provider).toBe("groq");
      expect(record.model).toBe("openai/gpt-oss-120b");
      expect(record.fallback).toBe("none");
      expect(record.error).toBeNull();
      expect(typeof record.latencyMs).toBe("number");
      expect(record.latencyMs).toBeGreaterThanOrEqual(5);
    }

    // Mock bands: fluency 6.5, vocabulary 6, grammar 5.5, pronunciation 6.
    expect(typed[0].criteria.pronunciation).toBeNull();
    expect(typed[0].overall).toBe(6);
    expect(spoken[0].criteria.pronunciation).toBe(6);
    expect(spoken[0].overall).toBe(6);
  });

  test("schema rejection retries in json_object mode and records that fallback", async () => {
    process.env.GROQ_API_KEY = "test-key";
    let calls = 0;
    const okFetch = createMockChatFetch();
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls += 1;
      if (calls === 1) {
        return new Response(JSON.stringify({ error: "schema not supported" }), {
          status: 400,
        });
      }
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        response_format?: unknown;
      };
      expect(body.response_format).toEqual({ type: "json_object" });
      return okFetch(input, init);
    }) as typeof fetch;

    const records = await runAiEvaluation([TYPED_CASE], realScorer(), { runs: 1 });

    expect(calls).toBe(2);
    expect(records[0].source).toBe("ai");
    expect(records[0].provider).toBe("groq");
    expect(records[0].model).toBe("openai/gpt-oss-120b");
    expect(records[0].fallback).toBe("json_object");
  });

  test("a failed provider falls through to the next provider and records that fallback", async () => {
    process.env.GROQ_API_KEY = "test-key";
    process.env.GEMINI_API_KEY = "test-key";
    const urls: string[] = [];
    const okFetch = createMockChatFetch();
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      urls.push(String(input));
      if (String(input).includes("groq")) {
        return new Response("unauthorized", { status: 401 });
      }
      return okFetch(input, init);
    }) as typeof fetch;

    const records = await runAiEvaluation([TYPED_CASE], realScorer(), { runs: 1 });

    expect(urls).toHaveLength(2);
    expect(urls[0]).toContain("groq");
    expect(urls[1]).toContain("googleapis");
    expect(records[0].source).toBe("ai");
    expect(records[0].provider).toBe("gemini");
    expect(records[0].model).toBe("gemini-flash-lite-latest");
    expect(records[0].fallback).toBe("next_provider");
  });

  test("scorer failure falls back to the local practice report like the app does", async () => {
    process.env.GROQ_API_KEY = "test-key";
    globalThis.fetch = (async () =>
      new Response("unauthorized", { status: 401 })) as unknown as typeof fetch;

    const records = await runAiEvaluation([TYPED_CASE], realScorer());

    expect(records).toHaveLength(3);
    for (const record of records) {
      expect(record.source).toBe("practice");
      expect(record.provider).toBeNull();
      expect(record.model).toBeNull();
      expect(record.fallback).toBe("local_practice");
      expect(record.error).toContain("groq request failed with status 401");
      expect(record.overall).toBeGreaterThan(0);
    }
  });

  test("fallback labels cover every combination", () => {
    const report = buildReport({ fluency: 6, vocabulary: 6, grammar: 6, pronunciation: null });
    const scored = (value: AiScoreMeta | null, source: Report["source"] = "ai"): ScoredWithAi => ({
      report: { ...report, source },
      meta: value,
      error: null,
    });
    expect(fallbackFor(scored(meta()))).toBe("none");
    expect(fallbackFor(scored(meta({ schemaFallback: true })))).toBe("json_object");
    expect(fallbackFor(scored(meta({ providerFallback: true })))).toBe("next_provider");
    expect(
      fallbackFor(scored(meta({ schemaFallback: true, providerFallback: true }))),
    ).toBe("json_object+next_provider");
    expect(fallbackFor(scored(null))).toBe("local_practice");
    expect(fallbackFor(scored(meta(), "practice"))).toBe("local_practice");
  });
});

describe("AI evaluation summary", () => {
  test("computes MAE, bias, stability and valid rate from 3 runs per case", async () => {
    const caseA: SpeakingCase = {
      ...TYPED_CASE,
      id: "p2-01",
      human: { fluency: 6, vocabulary: 6, grammar: 6, pronunciation: null },
    };
    const caseB: SpeakingCase = {
      ...TYPED_CASE,
      id: "p2-02",
      human: { fluency: 5.5, vocabulary: 5.5, grammar: 5.5, pronunciation: null },
    };
    const sequences: Record<string, number[]> = {
      "p2-01": [6, 6.5, 7],
      "p2-02": [5.5, 5.5, 5.5],
    };
    const counters: Record<string, number> = {};
    const scorer: CaseAiScorer = async (item) => {
      const index = counters[item.id] ?? 0;
      counters[item.id] = index + 1;
      const band = sequences[item.id][index];
      return {
        report: buildReport({
          fluency: band,
          vocabulary: band,
          grammar: band,
          pronunciation: null,
        }),
        meta: meta(),
        error: null,
      };
    };

    const records = await runAiEvaluation([caseA, caseB], scorer);
    const summary = summarizeAiRuns([caseA, caseB], records);

    expect(summary.totalRuns).toBe(6);
    expect(summary.validRuns).toBe(6);
    expect(summary.validRate).toBe(1);
    expect(summary.labeledCases).toBe(2);

    // Case A: mean 6.5 vs human 6. Case B: mean 5.5 vs human 5.5.
    expect(summary.overall).toEqual({ n: 2, mae: 0.25, bias: 0.25 });
    expect(summary.criteria.fluency).toEqual({ n: 2, mae: 0.25, bias: 0.25 });
    expect(summary.criteria.vocabulary).toEqual({ n: 2, mae: 0.25, bias: 0.25 });
    expect(summary.criteria.grammar).toEqual({ n: 2, mae: 0.25, bias: 0.25 });
    expect(summary.criteria.pronunciation).toBeNull();

    // Case A range is 1.0; case B range is 0.
    expect(summary.cases[0].overallMean).toBe(6.5);
    expect(summary.cases[0].overallRange).toBe(1);
    expect(summary.cases[1].overallMean).toBe(5.5);
    expect(summary.cases[1].overallRange).toBe(0);
    expect(summary.stability).toEqual({ cases: 2, withinHalf: 1, share: 0.5 });
  });

  test("counts local practice fallbacks as invalid AI runs", async () => {
    const scorer: CaseAiScorer = async () => ({
      report: buildReport(
        { fluency: 5, vocabulary: 5, grammar: 5, pronunciation: null },
        "practice",
      ),
      meta: null,
      error: "Error: provider down",
    });
    const records = await runAiEvaluation([TYPED_CASE], scorer);
    const summary = summarizeAiRuns([TYPED_CASE], records);

    expect(summary.totalRuns).toBe(3);
    expect(summary.validRuns).toBe(0);
    expect(summary.validRate).toBe(0);
    expect(summary.cases[0].fallbacks).toEqual([
      "local_practice",
      "local_practice",
      "local_practice",
    ]);
    expect(summary.overall).toBeNull();
    expect(summary.labeledCases).toBe(0);
    expect(summary.stability).toBeNull();
  });

  test("latency is recorded per run from the scorer call", async () => {
    const scorer: CaseAiScorer = async () => {
      await new Promise((resolve) => setTimeout(resolve, 12));
      return {
        report: buildReport({ fluency: 6, vocabulary: 6, grammar: 6, pronunciation: null }),
        meta: meta(),
        error: null,
      };
    };
    const records = await runAiEvaluation([TYPED_CASE], scorer, { runs: 2 });
    expect(records.map((record) => record.run)).toEqual([1, 2]);
    for (const record of records) {
      expect(record.latencyMs).toBeGreaterThanOrEqual(10);
    }
  });
});
