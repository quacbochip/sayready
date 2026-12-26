#!/usr/bin/env bun
// Pre-generates MP3 audio for the full sample conversations with Kokoro-82M
// and saves it as static files in public/audio/samples. One conversation for
// each built-in test at bands 6, 7 and 8, plus the default fallback samples.
// The files are served only through signed links. No API is called.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import path from "node:path";

import {
  bandSampleAudioKey,
  bandSampleTurns,
  bandSamples,
  testBandSamples,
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
      "Makes one MP3 per full sample conversation with Kokoro-82M:",
      "one for each built-in test at bands 6, 7 and 8, plus the 3 default samples.",
      "Files go to public/audio/samples/<key>.mp3 and are served by signed links.",
      "Files that already exist are skipped, so the script can be run again.",
      "Needs Python packages kokoro-onnx and soundfile, the model files in .venv/kokoro,",
      "and ffmpeg on PATH. Set KOKORO_MODEL_DIR or KOKORO_PYTHON to change paths.",
      "",
      "Options:",
      "  --examiner-voice <name>   Kokoro voice for the examiner (default bm_george)",
      "  --candidate-voice <name>  Kokoro voice for the candidate (default bf_emma)",
      "  --speed <n>               Speech speed (default 0.95)",
      "  --jobs <n>                Number of Python workers to run at once (default 1)",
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

function runWorker(pythonArgs: string[], threads: number): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(PYTHON, pythonArgs, {
      stdio: "inherit",
      env: { ...process.env, OMP_NUM_THREADS: String(threads) },
    });
    child.on("error", () => resolve(1));
    child.on("close", (code) => resolve(code ?? 1));
  });
}

async function main(): Promise<number> {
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

  const jobs = Math.max(1, Math.min(12, Number(argValue(argv, "--jobs")) || 1));
  const threads = Math.max(1, Math.floor(cpus().length / jobs));

  const seen = new Set<string>();
  const items: { key: string; turns: { speaker: string; text: string }[] }[] = [];
  for (const sample of [...bandSamples(), ...testBandSamples()]) {
    const key = bandSampleAudioKey(sample);
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ key, turns: bandSampleTurns(sample) });
  }
  console.log(`${items.length} conversations, ${jobs} worker(s), ${threads} thread(s) each.`);

  const scratch = mkdtempSync(path.join(tmpdir(), "saythi-sample-audio-"));
  try {
    const common = [
      path.join(process.cwd(), "scripts", "kokoro-conversation-audio.py"),
      "--out",
      OUT_DIR,
      "--model-dir",
      MODEL_DIR,
    ];
    const examinerVoice = argValue(argv, "--examiner-voice");
    if (examinerVoice) common.push("--examiner-voice", examinerVoice);
    const candidateVoice = argValue(argv, "--candidate-voice");
    if (candidateVoice) common.push("--candidate-voice", candidateVoice);
    const speed = argValue(argv, "--speed");
    if (speed) common.push("--speed", speed);
    if (argv.includes("--force")) common.push("--force");

    const runs: Promise<number>[] = [];
    for (let shard = 0; shard < jobs; shard += 1) {
      const shardItems = items.filter((_, index) => index % jobs === shard);
      if (shardItems.length === 0) continue;
      const inputPath = path.join(scratch, `samples-${shard}.json`);
      writeFileSync(inputPath, JSON.stringify(shardItems), "utf8");
      runs.push(runWorker([...common, "--input", inputPath], threads));
    }
    const codes = await Promise.all(runs);
    if (codes.some((code) => code !== 0)) {
      console.error("Sample conversation audio generation failed.");
      return 1;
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

process.exit(await main());
