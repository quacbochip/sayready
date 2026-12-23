#!/usr/bin/env bun
// Local speaking evaluation runner (Phase 1 local scorer, Phase 3 AI scorer).
// Loads eval/speaking/cases/*.json, validates them and prints band scores.
// The default mode uses only the local practice scorer: no AI call, no network,
// no database. The --ai mode calls the existing AI scorer directly without the
// app rate limits, Turnstile or database, and runs each case 3 times.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import {
  DEFAULT_AI_RUNS,
  createAiCaseScorer,
  humanOverallOf,
  runAiEvaluation,
  summarizeAiRuns,
  type AiEvalSummary,
  type AiRunRecord,
} from "../eval/speaking/ai-eval";
import {
  CASE_CRITERIA,
  validateSpeakingCase,
  type SpeakingCase,
} from "../eval/speaking/case-schema";
import { createMockChatFetch } from "../eval/speaking/mock-provider";
import { CRITERIA, formatBand } from "@/lib/report-utils";
import type { CriterionKey, Report } from "@/lib/types";
import { getQuestionsForMode } from "@/lib/questions";
import { buildPracticeReport, type ReportTestContext } from "@/lib/scoring";

const CASES_DIR = resolve(import.meta.dir, "../eval/speaking/cases");
const DEFAULT_RESULTS_PATH = resolve(
  import.meta.dir,
  "../eval/speaking/results/ai-runs.json",
);
const DEFAULT_TEST_TITLE = "Everyday life, skills and learning";

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/speaking-eval.ts [options]",
      "",
      "Options:",
      "  --case <id>   Score only this case id",
      "  --verbose     Print per-answer or per-criterion bands",
      "  --ai          Use the AI scorer (bypasses app limits and database)",
      "  --runs <n>    AI runs per case (default 3)",
      "  --mock        With --ai, use a local fake provider (no network, no AI)",
      "  --out <file>  Write AI run results here (default eval/speaking/results/ai-runs.json)",
      "  --help        Show this help",
      "",
      "Without --ai, this runner uses only the local practice scorer and makes no AI calls.",
    ].join("\n"),
  );
}

interface CliOptions {
  caseId: string | null;
  verbose: boolean;
  ai: boolean;
  mock: boolean;
  runs: number;
  out: string | null;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    caseId: null,
    verbose: false,
    ai: false,
    mock: false,
    runs: DEFAULT_AI_RUNS,
    out: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--verbose") {
      options.verbose = true;
    } else if (arg === "--ai") {
      options.ai = true;
    } else if (arg === "--mock") {
      options.mock = true;
    } else if (arg === "--case") {
      const value = argv[index + 1];
      if (!value) {
        console.error("Missing value for --case.");
        process.exit(1);
      }
      options.caseId = value;
      index += 1;
    } else if (arg === "--runs") {
      const value = argv[index + 1];
      const parsed = Number(value);
      if (!value || !Number.isInteger(parsed) || parsed < 1) {
        console.error("--runs needs a whole number of 1 or more.");
        process.exit(1);
      }
      options.runs = parsed;
      index += 1;
    } else if (arg === "--out") {
      const value = argv[index + 1];
      if (!value) {
        console.error("Missing value for --out.");
        process.exit(1);
      }
      options.out = value;
      index += 1;
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  if (options.mock && !options.ai) {
    console.error("--mock only works together with --ai.");
    process.exit(1);
  }
  return options;
}

function contextFor(item: SpeakingCase): ReportTestContext {
  return {
    testId: item.testId,
    testTitle: DEFAULT_TEST_TITLE,
    questions: getQuestionsForMode(item.mode),
    lang: item.lang,
  };
}

function localReportFor(item: SpeakingCase): Report {
  return buildPracticeReport(item.mode, item.answers, undefined, contextFor(item));
}

function bandOf(report: Report, key: CriterionKey): number | null {
  return report.criteria.find((criterion) => criterion.key === key)?.band ?? null;
}

function pad(value: string, width: number): string {
  return value.length >= width ? value : value.padEnd(width);
}

function signed(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;
}

function loadCases(caseId: string | null): {
  cases: SpeakingCase[];
  hadError: boolean;
} {
  let files: string[];
  try {
    files = readdirSync(CASES_DIR)
      .filter((name) => name.endsWith(".json"))
      .sort();
  } catch {
    console.error(`Cannot read cases folder: ${CASES_DIR}`);
    process.exit(1);
  }

  const cases: SpeakingCase[] = [];
  let hadError = false;

  for (const file of files) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8"));
    } catch (error) {
      hadError = true;
      console.error(`${file}: invalid JSON (${error instanceof Error ? error.message : "unknown error"})`);
      continue;
    }
    const result = validateSpeakingCase(parsed);
    if (!result.ok) {
      hadError = true;
      console.error(`${file}: invalid case`);
      for (const error of result.errors) console.error(`  - ${error}`);
      continue;
    }
    if (caseId && result.value.id !== caseId) continue;
    cases.push(result.value);
  }

  if (cases.length === 0) {
    console.error(
      caseId
        ? `No valid case found with id "${caseId}".`
        : "No valid cases found.",
    );
    process.exit(1);
  }
  return { cases, hadError };
}

function runLocalMode(
  cases: SpeakingCase[],
  options: CliOptions,
  hadError: boolean,
): void {
  const reports = cases.map((item) => ({ item, report: localReportFor(item) }));

  console.log("Speaking evaluation — local practice scorer (no AI calls)\n");

  const header = [
    pad("case", 26),
    pad("mode", 7),
    pad("overall", 8),
    ...CRITERIA.map((criterion) => pad(criterion.shortLabel.toLowerCase(), 8)),
    pad("source", 10),
    "human overall",
  ].join(" ");

  console.log(header);
  console.log("-".repeat(header.length));

  for (const { item, report } of reports) {
    const humanOverall = humanOverallOf(item);
    const cells = [
      pad(item.id, 26),
      pad(item.mode, 7),
      pad(formatBand(report.overall), 8),
      ...CRITERIA.map((criterion) =>
        pad(formatBand(bandOf(report, criterion.key)), 8),
      ),
      pad(report.source, 10),
      humanOverall === null ? "—" : formatBand(humanOverall),
    ];
    console.log(cells.join(" "));
    if (options.verbose) {
      for (const feedback of report.answers) {
        console.log(
          `    ${feedback.questionId}: band ${formatBand(feedback.band)} — ${feedback.note}`,
        );
      }
    }
  }

  const labeled = reports.filter(({ item }) => item.human !== null);
  console.log("");
  if (labeled.length === 0) {
    console.log("Human bands: 0 of", reports.length, "cases labeled. Error metrics need Phase 2 labels.");
    if (hadError) process.exit(1);
    return;
  }

  console.log(`Human comparison (${labeled.length} of ${reports.length} cases labeled):`);
  const diffs: number[] = [];
  let biasSum = 0;
  let biasCount = 0;

  for (const criterion of CRITERIA) {
    const errors: { diff: number; bias: number }[] = [];
    for (const { item, report } of labeled) {
      const human = item.human?.[criterion.key] ?? null;
      const local = bandOf(report, criterion.key);
      if (human === null || local === null) continue;
      errors.push({ diff: Math.abs(local - human), bias: local - human });
    }
    if (errors.length === 0) {
      console.log(`  ${pad(criterion.label, 32)} no comparable labels`);
      continue;
    }
    const mae = errors.reduce((sum, entry) => sum + entry.diff, 0) / errors.length;
    const bias = errors.reduce((sum, entry) => sum + entry.bias, 0) / errors.length;
    console.log(
      `  ${pad(criterion.label, 32)} n=${errors.length}  MAE ${mae.toFixed(2)}  bias ${bias >= 0 ? "+" : ""}${bias.toFixed(2)}`,
    );
  }

  for (const { item, report } of labeled) {
    const humanOverall = humanOverallOf(item);
    if (humanOverall === null) continue;
    diffs.push(Math.abs(report.overall - humanOverall));
    biasSum += report.overall - humanOverall;
    biasCount += 1;
  }
  if (diffs.length > 0) {
    const mae = diffs.reduce((sum, value) => sum + value, 0) / diffs.length;
    const bias = biasSum / biasCount;
    console.log(
      `  ${pad("Overall", 32)} n=${diffs.length}  MAE ${mae.toFixed(2)}  bias ${bias >= 0 ? "+" : ""}${bias.toFixed(2)}`,
    );
  }

  if (hadError) process.exit(1);
}

function printAiRecords(records: AiRunRecord[], options: CliOptions): void {
  const header = [
    pad("case", 26),
    pad("run", 4),
    pad("source", 9),
    pad("provider", 9),
    pad("model", 36),
    pad("latency", 10),
    pad("fallback", 29),
    "overall",
  ].join(" ");
  console.log(header);
  console.log("-".repeat(header.length));

  for (const record of records) {
    console.log(
      [
        pad(record.caseId, 26),
        pad(String(record.run), 4),
        pad(record.source, 9),
        pad(record.provider ?? "—", 9),
        pad(record.model ?? "—", 36),
        pad(`${record.latencyMs} ms`, 10),
        pad(record.fallback, 29),
        formatBand(record.overall),
      ].join(" "),
    );
    if (record.error) console.log(`    error: ${record.error}`);
    if (options.verbose) {
      console.log(
        `    ${CASE_CRITERIA.map((key) => `${key} ${formatBand(record.criteria[key])}`).join("  ")}`,
      );
    }
  }
}

function printAiSummary(summary: AiEvalSummary): void {
  console.log("\nCase summary");
  const header = [
    pad("case", 26),
    pad("runs", 5),
    pad("ai", 4),
    pad("providers", 12),
    pad("models", 26),
    pad("mean ms", 8),
    pad("fallbacks", 24),
    pad("overall mean", 13),
    pad("range", 6),
    "human",
  ].join(" ");
  console.log(header);
  console.log("-".repeat(header.length));

  for (const item of summary.cases) {
    const fallbacks = [...new Set(item.fallbacks)].join(", ");
    console.log(
      [
        pad(item.caseId, 26),
        pad(String(item.runs), 5),
        pad(String(item.validRuns), 4),
        pad(item.providers.join(",") || "—", 12),
        pad(item.models.join(",") || "—", 26),
        pad(String(item.meanLatencyMs), 8),
        pad(fallbacks || "—", 24),
        pad(item.overallMean === null ? "—" : formatBand(item.overallMean), 13),
        pad(item.overallRange === null ? "—" : item.overallRange.toFixed(2), 6),
        item.humanOverall === null ? "—" : formatBand(item.humanOverall),
      ].join(" "),
    );
  }

  console.log("\nMetrics");
  console.log(
    `  ${pad("Valid AI reports", 20)} ${summary.validRuns} of ${summary.totalRuns} (${Math.round(summary.validRate * 100)}%)  target >= 90%`,
  );
  if (summary.overall) {
    console.log(
      `  ${pad("Overall", 20)} n=${summary.overall.n}  MAE ${summary.overall.mae.toFixed(2)}  bias ${signed(summary.overall.bias)}  target MAE <= 0.75, |bias| <= 0.50`,
    );
  } else {
    console.log(
      `  ${pad("Overall", 20)} no human overall labels yet (needs Phase 2 labels)`,
    );
  }
  for (const key of CASE_CRITERIA) {
    const metric = summary.criteria[key];
    const label = CRITERIA.find((criterion) => criterion.key === key)?.label ?? key;
    if (!metric) {
      console.log(`  ${pad(label, 20)} no comparable human labels`);
      continue;
    }
    console.log(
      `  ${pad(label, 20)} n=${metric.n}  MAE ${metric.mae.toFixed(2)}  bias ${signed(metric.bias)}  target MAE <= 1.00, |bias| <= 0.50`,
    );
  }
  if (summary.stability) {
    console.log(
      `  ${pad("Overall run range", 20)} ${summary.stability.withinHalf} of ${summary.stability.cases} cases at 0.50 or less (${Math.round(summary.stability.share * 100)}%)  target >= 80%`,
    );
  } else {
    console.log(
      `  ${pad("Overall run range", 20)} needs at least 2 valid runs per case`,
    );
  }
  console.log(
    `  Human labels: ${summary.labeledCases} of ${summary.cases.length} cases labeled.`,
  );
}

function enableMockProvider(): void {
  for (const name of [
    "GROQ_API_KEY",
    "GROK_API_KEY",
    "GEMINI_API_KEY",
    "BASETEN_API_KEY",
  ]) {
    delete process.env[name];
  }
  process.env.GROQ_API_KEY = "eval-mock-key";
  globalThis.fetch = createMockChatFetch({
    delayMs: 5,
  }) as unknown as typeof fetch;
}

async function runAiMode(
  cases: SpeakingCase[],
  options: CliOptions,
  hadError: boolean,
): Promise<void> {
  // The AI modules import "server-only", which throws outside a Next server
  // bundle. Shim it before loading the scorer. No network keys are needed
  // unless --mock is not set.
  const { mock } = await import("bun:test");
  mock.module("server-only", () => ({}));
  if (options.mock) enableMockProvider();
  const { assessWithAiDetailed, isAiScoringConfigured } = await import("@/lib/ai");

  if (!isAiScoringConfigured()) {
    console.error(
      "No AI scoring API key is set. Set GROQ_API_KEY, GEMINI_API_KEY or BASETEN_API_KEY, or add --mock.",
    );
    process.exit(1);
  }

  const scorer = createAiCaseScorer({
    assessDetailed: assessWithAiDetailed,
    buildLocalReport: buildPracticeReport,
    contextFor,
  });

  const records = await runAiEvaluation(cases, scorer, { runs: options.runs });
  const summary = summarizeAiRuns(cases, records);

  console.log(
    `Speaking evaluation — AI scorer${options.mock ? " (mock provider, no network)" : ""} (${options.runs} ${options.runs === 1 ? "run" : "runs"} per case)\n`,
  );
  printAiRecords(records, options);
  printAiSummary(summary);

  const outPath = options.out ? resolve(options.out) : DEFAULT_RESULTS_PATH;
  const resultFile = {
    createdAt: new Date().toISOString(),
    mode: "ai",
    mock: options.mock,
    runs: options.runs,
    cases: cases.map((item) => ({
      id: item.id,
      mode: item.mode,
      lang: item.lang,
      human: item.human,
    })),
    records,
    summary,
  };
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(resultFile, null, 2)}\n`, "utf8");
  console.log(`\nResults written to ${outPath}`);

  if (summary.validRuns === 0) {
    console.error("No run got an AI report. Check the provider keys or use --mock.");
    process.exit(1);
  }
  if (hadError) process.exit(1);
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const { cases, hadError } = loadCases(options.caseId);
  if (options.ai) {
    await runAiMode(cases, options, hadError);
  } else {
    runLocalMode(cases, options, hadError);
  }
}

await main();
