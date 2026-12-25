#!/usr/bin/env bun
// Pre-generates MP3 audio for the full sample conversations (bands 6, 7, 8)
// with Kokoro-82M and saves it as static files in public/audio/samples.
// The files are served only through signed links. No API is called.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  bandSampleAudioKey,
  bandSampleTurns,
  bandSamples,
} from "@/lib/band-samples";

const OUT_DIR = path.join(process.cwd(), "public", "audio", "samples");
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
      "Usage: bun scripts/generate-band-samples-audio.ts [options]",
      "",
      "Makes one MP3 per full sample conversation (bands 6, 7, 8) with Kokoro-82M.",
      "Files go to public/audio/samples/<key>.mp3 and are served by signed links.",
      "Needs Python packages kokoro-onnx and soundfile, the model files in .venv/kokoro,",
      "and ffmpeg on PATH. Set KOKORO_MODEL_DIR or KOKORO_PYTHON to change paths.",
      "",
      "Options:",
      "  --examiner-voice <name>   Kokoro voice for the examiner (default bm_george)",
      "  --candidate-voice <name>  Kokoro voice for the candidate (default bf_emma)",
      "  --speed <n>               Speech speed (default 0.95)",
      "  --force                   Re-make files that already exist",
      "  --help                    Show this help",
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

  const items = bandSamples().map((sample) => ({
    key: bandSampleAudioKey(sample),
    turns: bandSampleTurns(sample),
  }));

  const scratch = mkdtempSync(path.join(tmpdir(), "saythi-sample-audio-"));
  const inputPath = path.join(scratch, "samples.json");
  writeFileSync(inputPath, JSON.stringify(items), "utf8");

  const pythonArgs = [
    path.join(process.cwd(), "scripts", "kokoro-conversation-audio.py"),
    "--input", inputPath,
    "--out", OUT_DIR,
    "--model-dir", MODEL_DIR,
  ];
  const examinerVoice = argValue(argv, "--examiner-voice");
  if (examinerVoice) pythonArgs.push("--examiner-voice", examinerVoice);
  const candidateVoice = argValue(argv, "--candidate-voice");
  if (candidateVoice) pythonArgs.push("--candidate-voice", candidateVoice);
  const speed = argValue(argv, "--speed");
  if (speed) pythonArgs.push("--speed", speed);
  if (argv.includes("--force")) pythonArgs.push("--force");

  try {
    const result = spawnSync(PYTHON, pythonArgs, { stdio: "inherit" });
    if (result.status !== 0) {
      console.error("Sample conversation audio generation failed.");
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
    `Done. ${files.length} MP3 files, ${(total / 1024 / 1024).toFixed(2)} MB in public/audio/samples.`,
  );
  return 0;
}

process.exit(main());
