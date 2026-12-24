#!/usr/bin/env bun
// Pre-generates examiner MP3 audio for every question in the test store and
// saves it in the server audio cache (Postgres). It needs DEEPGRAM_API_KEY and
// DATABASE_URL. It does not touch the app flow, scoring or prompts.

import { mock } from "bun:test";

import { examinerText } from "@/lib/examiner-text";
import type { PracticeTest } from "@/lib/tests/schema";

mock.module("server-only", () => ({}));

const { hasDatabase } = await import("@/lib/db");
const { listTests } = await import("@/lib/tests/store");
const { readCachedAudio } = await import("@/lib/tts/cache");
const {
  audioCacheKey,
  getAudioForText,
} = await import("@/lib/tts/question-audio");
const { hasSpeechProvider, questionVoiceModel } = await import(
  "@/lib/tts/provider"
);

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/generate-question-audio.ts [options]",
      "",
      "Creates one MP3 per test question and saves it in the server cache.",
      "Needs DEEPGRAM_API_KEY and DATABASE_URL in the environment.",
      "",
      "Options:",
      "  --test <id>  Only warm the questions of one test",
      "  --help       Show this help",
    ].join("\n"),
  );
}

function parseTestId(argv: string[]): string | null {
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--test") return argv[index + 1]?.trim() || null;
  }
  return null;
}

async function main(): Promise<number> {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return 0;
  }
  if (!hasSpeechProvider()) {
    console.error("DEEPGRAM_API_KEY is not set. No audio was made.");
    return 1;
  }
  if (!hasDatabase()) {
    console.error("DATABASE_URL is not set. The server cache needs Postgres.");
    return 1;
  }

  const onlyTest = parseTestId(argv);
  const tests: PracticeTest[] = await listTests();
  const selected = onlyTest
    ? tests.filter((test) => test.id === onlyTest)
    : tests;
  if (selected.length === 0) {
    console.error(onlyTest ? `Test not found: ${onlyTest}` : "No tests found.");
    return 1;
  }

  const model = questionVoiceModel();
  const seen = new Set<string>();
  let cached = 0;
  let created = 0;
  const failed: string[] = [];

  for (const test of selected) {
    for (const question of test.questions) {
      const text = examinerText(question).trim();
      if (!text || seen.has(text)) continue;
      seen.add(text);
      if (await readCachedAudio(audioCacheKey(text, model))) {
        cached += 1;
        continue;
      }
      const audio = await getAudioForText(text);
      if (audio) {
        created += 1;
        console.log(`Made MP3: ${test.id} / ${question.id}`);
      } else {
        failed.push(`${test.id}/${question.id}`);
      }
    }
  }

  console.log(
    `Done. ${created} new MP3, ${cached} already cached, ${failed.length} failed.`,
  );
  if (failed.length > 0) {
    console.error(`Failed: ${failed.join(", ")}`);
    return 1;
  }
  return 0;
}

process.exit(await main());
