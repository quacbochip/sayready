// Phase 3 AI evaluation core.
// Runs each case several times through an injected AI scorer and records
// provider, model, latency and fallback for every run. No network, no
// database and no rate limits live here; the caller supplies the scorer.

import type { TestMode } from "@/lib/questions";
import { averageBand } from "@/lib/report-utils";
import type { ReportTestContext } from "@/lib/scoring";
import type { AnswerRecord, CriterionKey, Report } from "@/lib/types";

import { CASE_CRITERIA, type SpeakingCase } from "./case-schema";

export const DEFAULT_AI_RUNS = 3;

/** What kind of fallback the run used, if any. */
export type EvalFallback =
  | "none"
  | "json_object"
  | "next_provider"
  | "json_object+next_provider"
  | "local_practice";

/** Provider details for one AI call. Mirrors AssessmentMeta without server-only. */
export interface AiScoreMeta {
  provider: string;
  model: string;
  schemaFallback: boolean;
  providerFallback: boolean;
}

/** Result of scoring one case, whether AI or local fallback made the report. */
export interface ScoredWithAi {
  report: Report;
  meta: AiScoreMeta | null;
  error: string | null;
}

export type CaseAiScorer = (item: SpeakingCase) => Promise<ScoredWithAi>;

export type DetailedAssessor = (
  mode: TestMode,
  answers: AnswerRecord[],
  context?: ReportTestContext,
) => Promise<{ report: Report; meta: AiScoreMeta }>;

export interface AiScorerDependencies {
  assessDetailed: DetailedAssessor;
  buildLocalReport: (
    mode: TestMode,
    answers: AnswerRecord[],
    notice?: string,
    context?: ReportTestContext,
  ) => Report;
  contextFor: (item: SpeakingCase) => ReportTestContext;
}

export interface AiRunRecord {
  caseId: string;
  run: number;
  source: "ai" | "practice";
  provider: string | null;
  model: string | null;
  latencyMs: number;
  fallback: EvalFallback;
  overall: number;
  criteria: Record<CriterionKey, number | null>;
  error: string | null;
}

export interface MetricSummary {
  n: number;
  mae: number;
  bias: number;
}

export interface AiCaseSummary {
  caseId: string;
  runs: number;
  validRuns: number;
  providers: string[];
  models: string[];
  fallbacks: EvalFallback[];
  meanLatencyMs: number;
  overallMean: number | null;
  overallRange: number | null;
  criteriaMean: Record<CriterionKey, number | null>;
  humanOverall: number | null;
}

export interface AiEvalSummary {
  totalRuns: number;
  validRuns: number;
  validRate: number;
  labeledCases: number;
  cases: AiCaseSummary[];
  overall: MetricSummary | null;
  criteria: Record<CriterionKey, MetricSummary | null>;
  /** Cases with at least two valid runs whose overall range is 0.5 or less. */
  stability: { cases: number; withinHalf: number; share: number } | null;
}

function bandOf(report: Report, key: CriterionKey): number | null {
  return report.criteria.find((criterion) => criterion.key === key)?.band ?? null;
}

function criteriaBands(report: Report): Record<CriterionKey, number | null> {
  const bands = {} as Record<CriterionKey, number | null>;
  for (const key of CASE_CRITERIA) bands[key] = bandOf(report, key);
  return bands;
}

/** Turns the scorer metadata into one short fallback label. */
export function fallbackFor(scored: ScoredWithAi): EvalFallback {
  if (!scored.meta || scored.report.source !== "ai") return "local_practice";
  const { schemaFallback, providerFallback } = scored.meta;
  if (schemaFallback && providerFallback) return "json_object+next_provider";
  if (schemaFallback) return "json_object";
  if (providerFallback) return "next_provider";
  return "none";
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`.slice(0, 200);
  return "Unknown error";
}

/**
 * Builds a scorer that calls the AI and falls back to the local practice
 * report on error, the same way the app service does. It does not touch rate
 * limits, Turnstile or the database.
 */
export function createAiCaseScorer(deps: AiScorerDependencies): CaseAiScorer {
  return async (item) => {
    const context = deps.contextFor(item);
    try {
      const { report, meta } = await deps.assessDetailed(
        item.mode,
        item.answers,
        context,
      );
      return { report, meta, error: null };
    } catch (error) {
      const report = deps.buildLocalReport(item.mode, item.answers, undefined, context);
      return { report, meta: null, error: errorMessage(error) };
    }
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return round2(values.reduce((sum, value) => sum + value, 0) / values.length);
}

/** Runs every case the given number of times and records each run. */
export async function runAiEvaluation(
  cases: SpeakingCase[],
  scorer: CaseAiScorer,
  options: { runs?: number } = {},
): Promise<AiRunRecord[]> {
  const runs = Math.max(1, Math.trunc(options.runs ?? DEFAULT_AI_RUNS));
  const records: AiRunRecord[] = [];
  for (const item of cases) {
    for (let run = 1; run <= runs; run += 1) {
      const started = performance.now();
      const scored = await scorer(item);
      const latencyMs = Math.max(0, Math.round(performance.now() - started));
      records.push({
        caseId: item.id,
        run,
        source: scored.report.source,
        provider: scored.meta?.provider ?? null,
        model: scored.meta?.model ?? null,
        latencyMs,
        fallback: fallbackFor(scored),
        overall: scored.report.overall,
        criteria: criteriaBands(scored.report),
        error: scored.error,
      });
    }
  }
  return records;
}

export function humanOverallOf(item: SpeakingCase): number | null {
  if (!item.human) return null;
  const values = Object.values(item.human).filter(
    (value): value is number => value !== null,
  );
  return values.length > 0 ? averageBand(values) : null;
}

function metricSummary(
  entries: { predicted: number; human: number }[],
): MetricSummary | null {
  if (entries.length === 0) return null;
  let absolute = 0;
  let bias = 0;
  for (const entry of entries) {
    absolute += Math.abs(entry.predicted - entry.human);
    bias += entry.predicted - entry.human;
  }
  return {
    n: entries.length,
    mae: round2(absolute / entries.length),
    bias: round2(bias / entries.length),
  };
}

/** Summarises run records: valid rate, fallbacks, latency, stability and human error. */
export function summarizeAiRuns(
  cases: SpeakingCase[],
  records: AiRunRecord[],
): AiEvalSummary {
  const caseSummaries: AiCaseSummary[] = [];
  const overallEntries: { predicted: number; human: number }[] = [];
  const criteriaEntries = {} as Record<CriterionKey, { predicted: number; human: number }[]>;
  for (const key of CASE_CRITERIA) criteriaEntries[key] = [];
  let stabilityCases = 0;
  let withinHalf = 0;

  for (const item of cases) {
    const own = records.filter((record) => record.caseId === item.id);
    const valid = own.filter((record) => record.source === "ai");
    const overallValues = valid.map((record) => record.overall);
    const overallMean = mean(overallValues);
    const overallRange =
      overallValues.length >= 2
        ? round2(Math.max(...overallValues) - Math.min(...overallValues))
        : null;
    const criteriaMean = {} as Record<CriterionKey, number | null>;
    for (const key of CASE_CRITERIA) {
      criteriaMean[key] = mean(
        valid
          .map((record) => record.criteria[key])
          .filter((value): value is number => value !== null),
      );
    }
    const humanOverall = humanOverallOf(item);
    caseSummaries.push({
      caseId: item.id,
      runs: own.length,
      validRuns: valid.length,
      providers: [...new Set(valid.map((record) => record.provider).filter((v): v is string => v !== null))],
      models: [...new Set(valid.map((record) => record.model).filter((v): v is string => v !== null))],
      fallbacks: own.map((record) => record.fallback),
      meanLatencyMs:
        own.length > 0
          ? Math.round(own.reduce((sum, record) => sum + record.latencyMs, 0) / own.length)
          : 0,
      overallMean,
      overallRange,
      criteriaMean,
      humanOverall,
    });

    if (overallMean !== null && humanOverall !== null) {
      overallEntries.push({ predicted: overallMean, human: humanOverall });
    }
    if (item.human) {
      for (const key of CASE_CRITERIA) {
        const human = item.human[key];
        const predicted = criteriaMean[key];
        if (human !== null && predicted !== null) {
          criteriaEntries[key].push({ predicted, human });
        }
      }
    }
    if (overallRange !== null) {
      stabilityCases += 1;
      if (overallRange <= 0.5) withinHalf += 1;
    }
  }

  const totalRuns = records.length;
  const validRuns = records.filter((record) => record.source === "ai").length;
  const labeledCases = cases.filter(
    (item) => item.human !== null && humanOverallOf(item) !== null,
  ).length;

  const criteria = {} as Record<CriterionKey, MetricSummary | null>;
  for (const key of CASE_CRITERIA) {
    criteria[key] = metricSummary(criteriaEntries[key]);
  }

  return {
    totalRuns,
    validRuns,
    validRate: totalRuns > 0 ? round2(validRuns / totalRuns) : 0,
    labeledCases,
    cases: caseSummaries,
    overall: metricSummary(overallEntries),
    criteria,
    stability:
      stabilityCases > 0
        ? {
            cases: stabilityCases,
            withinHalf,
            share: round2(withinHalf / stabilityCases),
          }
        : null,
  };
}
