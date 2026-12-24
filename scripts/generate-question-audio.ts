#!/usr/bin/env bun
// Pre-generates examiner MP3 audio for every built-in question with Kokoro-82M
// and saves it as static files in public/audio/questions. No API is called.
// The browser plays these files and uses browser speech when a file is missing.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { examinerText } from "@/lib/examiner-text";
import { questionAudioKey } from "@/lib/question-audio";
import { createBuiltInTests } from "@/lib/tests/builtinTests";

const OUT_DIR = path.join(process.cwd(), "public", "audio", "questions");
const MODEL_DIR =
  process.env.KOKORO_MODEL_DIR?.trim() ||
  path.join(process.cwd(), ".venv", "kokoro");
const PYTHON =
  process.env.KOKORO_PYTHON?.trim() ||
  (process.platform === "win32"
    ? path.join(process.cwd(), ".venv", "Scripts", "python.exe")
    : path.join(process.cwd(), ".venv", "bin", "python"));

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/generate-question-audio.ts [options]",
      "",
      "Makes one MP3 per built-in question with Kokoro-82M (kokoro-onnx).",
      "Files go to public/audio/questions/<key>.mp3 and are served as static files.",
      "Needs Python packages kokoro-onnx and soundfile, the model files in .venv/kokoro,",
      "and ffmpeg on PATH. Set KOKORO_MODEL_DIR or KOKORO_PYTHON to change paths.",
      "",
      "Options:",
      "  --test <id>     Only make files for one built-in test",
      "  --voice <name>  Kokoro voice (default bf_emma)",
      "  --speed <n>     Speech speed (default 0.95)",
      "  --force         Re-make files that already exist",
      "  --help          Show this help",
    ].join("\n"),
  );
}

function argValue(argv: string[], name: string): string | null {
  const index = argv.indexOf(name);
  if (index < 0) return null;
  return argv[index + 1]?.trim() || null;
}

function main(): number {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return 0;
  }
  if (!existsSync(PYTHON)) {
    console.error(`Python was not found at ${PYTHON}. Set KOKORO_PYTHON.`);
    return 1;
  }
  const modelPath = path.join(MODEL_DIR, "kokoro-v1.0.onnx");
  const voicesPath = path.join(MODEL_DIR, "voices-v1.0.bin");
  if (!existsSync(modelPath) || !existsSync(voicesPath)) {
    console.error(`Kokoro model files are missing in ${MODEL_DIR}. Set KOKORO_MODEL_DIR.`);
    return 1;
  }

  const onlyTest = argValue(argv, "--test");
  const tests = createBuiltInTests();
  const selected = onlyTest ? tests.filter((test) => test.id === onlyTest) : tests;
  if (selected.length === 0) {
    console.error(onlyTest ? `Test not found: ${onlyTest}` : "No built-in tests found.");
    return 1;
  }

  const texts = new Map<string, string>();
  for (const test of selected) {
    for (const question of test.questions) {
      const text = examinerText(question).trim();
      if (!text) continue;
      texts.set(questionAudioKey(text), text);
    }
  }

  const scratch = mkdtempSync(path.join(tmpdir(), "saythi-audio-"));
  const inputPath = path.join(scratch, "texts.json");
  writeFileSync(
    inputPath,
    JSON.stringify([...texts].map(([key, text]) => ({ key, text }))),
    "utf8",
  );

  const pythonArgs = [
    path.join(process.cwd(), "scripts", "kokoro-question-audio.py"),
    "--input", inputPath,
    "--out", OUT_DIR,
    "--model-dir", MODEL_DIR,
  ];
  const voice = argValue(argv, "--voice");
  if (voice) pythonArgs.push("--voice", voice);
  const speed = argValue(argv, "--speed");
  if (speed) pythonArgs.push("--speed", speed);
  if (argv.includes("--force")) pythonArgs.push("--force");

  try {
    const result = spawnSync(PYTHON, pythonArgs, { stdio: "inherit" });
    if (result.status !== 0) {
      console.error("Audio generation failed.");
      return result.status ?? 1;
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  const files = readdirSync(OUT_DIR).filter((name) => name.endsWith(".mp3"));
  const total = files.reduce(
    (sum, name) => sum + statSync(path.join(OUT_DIR, name)).size,
    0,
  );
  console.log(
    `Done. ${files.length} MP3 files, ${(total / 1024 / 1024).toFixed(2)} MB in public/audio/questions.`,
  );
  return 0;
}

process.exit(main());
