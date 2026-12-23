#!/usr/bin/env bun
// Checks that the private audio folder has a recording for every spoken answer.
// It reads file names only. It opens no audio, writes nothing, and uses no network.

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { AUDIO_EXTENSIONS, checkAudio } from "../eval/speaking/audio-check";
import { validateSpeakingCase, type SpeakingCase } from "../eval/speaking/case-schema";

const CASES_DIR = resolve(import.meta.dir, "../eval/speaking/cases");
const DEFAULT_AUDIO_DIR = resolve(import.meta.dir, "../eval/speaking/private-audio");

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/speaking-audio-check.ts [options]",
      "",
      "Options:",
      "  --dir <path>  Private audio folder (default eval/speaking/private-audio,",
      "                or the SPEAKING_AUDIO_DIR env value)",
      "  --case <id>   Check only this case id",
      "  --help        Show this help",
      "",
      "Audio file names: <caseId>/<questionId>.<ext> for one answer,",
      "or <caseId>/case.<ext> for one full-case recording.",
      `Extensions: ${AUDIO_EXTENSIONS.join(", ")}`,
    ].join("\n"),
  );
}

function parseArgs(argv: string[]): { dir: string | null; caseId: string | null } {
  let dir: string | null = null;
  let caseId: string | null = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--dir" || arg === "--case") {
      const value = argv[index + 1];
      if (!value) {
        console.error(`Missing value for ${arg}.`);
        process.exit(1);
      }
      if (arg === "--dir") dir = value;
      else caseId = value;
      index += 1;
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return { dir, caseId };
}

function loadCases(caseId: string | null): SpeakingCase[] {
  const cases: SpeakingCase[] = [];
  const files = readdirSync(CASES_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort();
  for (const file of files) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8"));
    } catch {
      continue;
    }
    const result = validateSpeakingCase(parsed);
    if (!result.ok) continue;
    // Starter smoke cases are not part of the labeled golden set.
    if (result.value.id.startsWith("starter-")) continue;
    if (caseId && result.value.id !== caseId) continue;
    cases.push(result.value);
  }
  if (cases.length === 0) {
    console.error(
      caseId ? `No valid case found with id "${caseId}".` : "No valid cases found.",
    );
    process.exit(1);
  }
  return cases;
}

function pad(value: string, width: number): string {
  return value.length >= width ? value : value.padEnd(width);
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const audioDir = args.dir
    ? resolve(args.dir)
    : process.env.SPEAKING_AUDIO_DIR
      ? resolve(process.env.SPEAKING_AUDIO_DIR)
      : DEFAULT_AUDIO_DIR;
  const cases = loadCases(args.caseId);
  const rows = checkAudio(audioDir, cases);

  console.log(`Speaking evaluation — private audio check (file names only)\n`);
  console.log(`Audio folder: ${audioDir}\n`);

  console.log([pad("case", 8), pad("question", 18), pad("audio", 8), "file"].join(" "));
  console.log("-".repeat(64));
  for (const row of rows) {
    console.log(
      [pad(row.caseId, 8), pad(row.questionId, 18), pad(row.status, 8), row.file ?? "—"].join(" "),
    );
  }

  const present = rows.filter((row) => row.status === "present").length;
  const missingCases = [...new Set(rows.filter((row) => row.status === "missing").map((row) => row.caseId))];
  console.log("");
  console.log(
    `Spoken answers: ${rows.length}. With audio: ${present}. Without audio: ${rows.length - present}.`,
  );
  if (missingCases.length > 0) {
    console.log(`Cases with missing audio: ${missingCases.join(", ")}`);
    process.exit(1);
  }
}

main();
