#!/usr/bin/env bun
// Pre-generates MP3 audio for the fixed guide examples with Kokoro-82M and
// saves it as static files in public/audio/guides. No API is called.
// The browser plays these files and uses browser speech when a file is missing.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { guideConversations } from "@/lib/guide-samples";
import { guideAudioKey } from "@/lib/question-audio";
import { speechText } from "@/lib/speech-text";

const OUT_DIR = path.join(process.cwd(), "public", "audio", "guides");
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
      "Usage: bun scripts/generate-guide-audio.ts [options]",
      "",
      "Makes one MP3 per fixed guide example with Kokoro-82M (kokoro-onnx).",
      "Files go to public/audio/guides/<key>.mp3 and are served as static files.",
      "Needs Python packages kokoro-onnx and soundfile, the model files in .venv/kokoro,",
      "and ffmpeg on PATH. Set KOKORO_MODEL_DIR or KOKORO_PYTHON to change paths.",
      "",
      "Options:",
      "  --question-voice <name>  Kokoro voice for questions (default bm_george)",
      "  --answer-voice <name>    Kokoro voice for answers (default bf_emma)",
      "  --speed <n>              Speech speed (default 0.95)",
      "  --force                  Re-make files that already exist",
      "  --help                   Show this help",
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

  const items = guideConversations().map((guide) => ({
    key: guideAudioKey(guide.question, guide.answer),
    question: speechText(guide.question),
    answer: speechText(guide.answer),
  }));

  const scratch = mkdtempSync(path.join(tmpdir(), "saythi-guide-audio-"));
  const inputPath = path.join(scratch, "guides.json");
  writeFileSync(inputPath, JSON.stringify(items), "utf8");

  const pythonArgs = [
    path.join(process.cwd(), "scripts", "kokoro-guide-audio.py"),
    "--input", inputPath,
    "--out", OUT_DIR,
    "--model-dir", MODEL_DIR,
  ];
  const questionVoice = argValue(argv, "--question-voice");
  if (questionVoice) pythonArgs.push("--question-voice", questionVoice);
  const answerVoice = argValue(argv, "--answer-voice");
  if (answerVoice) pythonArgs.push("--answer-voice", answerVoice);
  const speed = argValue(argv, "--speed");
  if (speed) pythonArgs.push("--speed", speed);
  if (argv.includes("--force")) pythonArgs.push("--force");

  try {
    const result = spawnSync(PYTHON, pythonArgs, { stdio: "inherit" });
    if (result.status !== 0) {
      console.error("Guide audio generation failed.");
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
    `Done. ${files.length} MP3 files, ${(total / 1024 / 1024).toFixed(2)} MB in public/audio/guides.`,
  );
  return 0;
}

process.exit(main());
