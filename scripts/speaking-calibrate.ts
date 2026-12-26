#!/usr/bin/env bun
// Scoring accuracy check against the teacher labels in eval/speaking/cases.
// Default mode uses the local practice scorer: no AI call, no network.
// With --ai <file> it reads the run records written by
// `bun scripts/speaking-eval.ts --ai --out <file>` and compares the AI scores.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import {
  CALIBRATION_TARGETS,
  calibrate,
  formatCalibrationReport,
  type CalibrationPrediction,
} from "../eval/speaking/calibration";
import { validateSpeakingCase, type SpeakingCase } from "../eval/speaking/case-schema";
import { getQuestionsForMode } from "@/lib/questions";
import type { CriterionKey, Report } from "@/lib/types";
import { buildPracticeReport, type ReportTestContext } from "@/lib/scoring";

const CASES_DIR = resolve(import.meta.dir, "../eval/speaking/cases");
const RESULTS_DIR = resolve(import.meta.dir, "../eval/speaking/results");
const DEFAULT_TEST_TITLE = "Everyday life, skills and learning";

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/speaking-calibrate.ts [options]",
      "",
      "Options:",
      "  --ai <file>   Read AI run results from this file instead of the local scorer",
      "  --out <file>  Write the calibration summary here (default eval/speaking/results/calibration-<mode>.json)",
      "  --check       Exit 1 when there are fewer than 30 labels or a target fails",
      "  --help        Show this help",
      "",
      `Targets: ${CALIBRATION_TARGETS.minLabeledCases}+ labeled cases, overall MAE <= ${CALIBRATION_TARGETS.overallMae}, criterion MAE <= ${CALIBRATION_TARGETS.criterionMae}, |bias| <= ${CALIBRATION_TARGETS.absBias}.`,
    ].join("\n"),
  );
}

interface CliOptions {
  aiFile: string | null;
  out: string | null;
  check: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { aiFile: null, out: null, check: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (arg === "--check") {
      options.check = true;
    } else if (arg === "--ai") {
      const value = argv[index + 1];
      if (!value) {
        console.error("Missing value for --ai.");
        process.exit(1);
      }
      options.aiFile = resolve(value);
      index += 1;
    } else if (arg === "--out") {
      const value = argv[index + 1];
      if (!value) {
        console.error("Missing value for --out.");
        process.exit(1);
      }
      options.out = resolve(value);
      index += 1;
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return options;
}

function loadCases(caseId: string | null): { cases: SpeakingCase[]; hadError: boolean } {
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
    console.error("No valid cases found.");
    process.exit(1);
  }
  return { cases, hadError };
}

function criteriaBands(report: Report): Record<CriterionKey, number | null> {
  const bands: Record<CriterionKey, number | null> = {
    fluency: null,
    vocabulary: null,
    grammar: null,
    pronunciation: null,
  };
  for (const criterion of report.criteria) bands[criterion.key] = criterion.band;
  return bands;
}

function localPredictions(cases: SpeakingCase[]): CalibrationPrediction[] {
  return cases.map((item) => {
    const context: ReportTestContext = {
      testId: item.testId,
      testTitle: DEFAULT_TEST_TITLE,
      questions: getQuestionsForMode(item.mode),
      lang: item.lang,
    };
    const report = buildPracticeReport(item.mode, item.answers, undefined, context);
    return {
      caseId: item.id,
      overall: report.overall,
      criteria: criteriaBands(report),
    };
  });
}

interface AiRunFile {
  records?: {
    caseId?: unknown;
    source?: unknown;
    overall?: unknown;
    criteria?: Record<string, unknown>;
  }[];
}

function aiPredictionsFromFile(path: string, cases: SpeakingCase[]): CalibrationPrediction[] {
  let parsed: AiRunFile;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8")) as AiRunFile;
  } catch (error) {
    console.error(
      `Cannot read AI results file: ${path} (${error instanceof Error ? error.message : "unknown error"})`,
    );
    process.exit(1);
  }
  const records = Array.isArray(parsed.records) ? parsed.records : [];
  const grouped = new Map<string, typeof records>();
  for (const record of records) {
    if (record.source !== "ai") continue;
    const caseId = typeof record.caseId === "string" ? record.caseId : "";
    if (!caseId) continue;
    const list = grouped.get(caseId) ?? [];
    list.push(record);
    grouped.set(caseId, list);
  }
  const predictions: CalibrationPrediction[] = [];
  const keys: CriterionKey[] = ["fluency", "vocabulary", "grammar", "pronunciation"];
  for (const item of cases) {
    const runs = grouped.get(item.id);
    if (!runs || runs.length === 0) continue;
    const overalls = runs
      .map((record) => record.overall)
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
    if (overalls.length === 0) continue;
    const criteria = {} as Record<CriterionKey, number | null>;
    for (const key of keys) {
      const values = runs
        .map((record) => record.criteria?.[key])
        .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
      criteria[key] =
        values.length > 0
          ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100
          : null;
    }
    predictions.push({
      caseId: item.id,
      overall:
        Math.round((overalls.reduce((sum, value) => sum + value, 0) / overalls.length) * 100) / 100,
      criteria,
    });
  }
  return predictions;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const { cases, hadError } = loadCases(null);
  const useAi = options.aiFile !== null;
  const predictions = useAi
    ? aiPredictionsFromFile(options.aiFile as string, cases)
    : localPredictions(cases);
  const result = calibrate(cases, predictions);
  const sourceLabel = useAi ? `AI (${options.aiFile})` : "local practice";
  console.log(formatCalibrationReport(result, sourceLabel));

  const outPath =
    options.out ??
    join(RESULTS_DIR, `calibration-${useAi ? "ai" : "local"}.json`);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(
    outPath,
    `${JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        source: useAi ? "ai" : "local",
        aiResultsFile: useAi ? options.aiFile : null,
        ...result,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
  console.log(`\nSummary written to ${outPath}`);

  if (options.check && !result.passed) {
    console.error("Calibration check failed.");
    process.exit(1);
  }
  if (hadError) process.exit(1);
}

main();
