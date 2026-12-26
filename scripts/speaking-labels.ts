#!/usr/bin/env bun
// Applies the teacher's CSV bands to eval/speaking/cases/*.json.
// No AI calls, no network and no database.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { validateSpeakingCase, type SpeakingCase } from "../eval/speaking/case-schema";
import {
  applyLabelsToCase,
  parseLabelCsv,
  type LabelRow,
} from "../eval/speaking/labels";

const CASES_DIR = resolve(import.meta.dir, "../eval/speaking/cases");
const DEFAULT_CSV = resolve(import.meta.dir, "../eval/speaking/labeling-template.csv");

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/speaking-labels.ts [options]",
      "",
      "Options:",
      "  --csv <file>  Label CSV to read (default eval/speaking/labeling-template.csv)",
      "  --dry-run     Check the CSV and show the cases, but write no files",
      "  --help        Show this help",
      "",
      "Copies human bands and the rater name from the CSV into the case files.",
    ].join("\n"),
  );
}

interface CliOptions {
  csv: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { csv: DEFAULT_CSV, dryRun: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--csv") {
      const value = argv[index + 1];
      if (!value) {
        console.error("Missing value for --csv.");
        process.exit(1);
      }
      options.csv = resolve(value);
      index += 1;
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return options;
}

function loadCaseFiles(): Map<string, { file: string; raw: Record<string, unknown> }> {
  const files = readdirSync(CASES_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort();
  const byId = new Map<string, { file: string; raw: Record<string, unknown> }>();
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8")) as Record<
      string,
      unknown
    >;
    const id = typeof raw.id === "string" ? raw.id : "";
    if (id) byId.set(id, { file, raw });
  }
  return byId;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  let csvText: string;
  try {
    csvText = readFileSync(options.csv, "utf8");
  } catch {
    console.error(`Cannot read CSV file: ${options.csv}`);
    process.exit(1);
  }
  const parsed = parseLabelCsv(csvText);
  if (!parsed.ok) {
    console.error("The label CSV has errors:");
    for (const error of parsed.errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  const cases = loadCaseFiles();
  const errors: string[] = [];
  const updates: { file: string; row: LabelRow; updated: SpeakingCase }[] = [];

  for (const row of parsed.rows) {
    const found = cases.get(row.caseId);
    if (!found) {
      errors.push(`Case "${row.caseId}" is not in ${CASES_DIR}.`);
      continue;
    }
    const updatedRaw = applyLabelsToCase(found.raw, row);
    const checked = validateSpeakingCase(updatedRaw);
    if (!checked.ok) {
      errors.push(`${found.file}: ${checked.errors.join(" ")}`);
      continue;
    }
    const allTyped = checked.value.answers.every((answer) => answer.source === "typed");
    if (allTyped && checked.value.human?.pronunciation !== null) {
      errors.push(`${found.file}: typed case must not have a pronunciation band.`);
      continue;
    }
    updates.push({ file: found.file, row, updated: checked.value });
  }

  if (errors.length > 0) {
    console.error("No files were written. Fix these problems first:");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  if (updates.length === 0) {
    console.log(
      `No labeled rows found in ${options.csv}. ${parsed.skipped.length} rows are still blank.`,
    );
    return;
  }

  for (const update of updates) {
    const path = join(CASES_DIR, update.file);
    if (options.dryRun) {
      console.log(`Would label ${update.row.caseId} (${update.file}): ${JSON.stringify(update.row.human)} by ${update.row.rater}`);
      continue;
    }
    writeFileSync(path, `${JSON.stringify(update.updated, null, 2)}\n`, "utf8");
    console.log(`Labeled ${update.row.caseId} (${update.file}): ${JSON.stringify(update.row.human)} by ${update.row.rater}`);
  }
  console.log(
    `\n${updates.length} case${updates.length === 1 ? "" : "s"} ${options.dryRun ? "ready to label (dry run)" : "updated"}. ${parsed.skipped.length} blank rows skipped.`,
  );
}

main();
