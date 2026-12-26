#!/usr/bin/env bun
// Uploads every MP3 in public/audio/{questions,guides,samples} to an
// S3-compatible bucket (for example Backblaze B2). The bucket stays private.
// The app serves these files through signed links that redirect to short-lived
// storage links.
//
// Needs these environment variables:
//   S3_ENDPOINT, S3_REGION, S3_BUCKET_NAME, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY
// For Backblaze B2: create an application key with read and write access, and
// use the bucket endpoint, for example https://s3.us-west-004.backblazeb2.com
// with region us-west-004. Set the same values on the server.

import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { presignS3Url, s3Config, s3ObjectKey } from "../src/lib/s3-audio";

const KINDS = ["questions", "guides", "samples"] as const;

function printHelp(): void {
  console.log(
    [
      "Usage: bun scripts/upload-audio-to-storage.ts [options]",
      "",
      "Uploads all MP3 files in public/audio/questions, public/audio/guides and",
      "public/audio/samples to the bucket named by S3_BUCKET_NAME.",
      "Files are overwritten when they already exist in the bucket.",
      "",
      "Options:",
      "  --kind <name>   Upload only one kind: questions, guides or samples",
      "  --dry-run       Print the file count and total size, upload nothing",
      "  --help          Show this help",
    ].join("\n"),
  );
}

function argValue(argv: string[], name: string): string | null {
  const index = argv.indexOf(name);
  if (index < 0) return null;
  return argv[index + 1]?.trim() || null;
}

async function main(): Promise<number> {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return 0;
  }
  const config = s3Config();
  if (!config) {
    console.error(
      "Storage is not set. Add S3_ENDPOINT, S3_REGION, S3_BUCKET_NAME, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.",
    );
    return 1;
  }
  const onlyKind = argValue(argv, "--kind");
  if (onlyKind && !(KINDS as readonly string[]).includes(onlyKind)) {
    console.error(`Unknown kind "${onlyKind}". Use questions, guides or samples.`);
    return 1;
  }
  const dryRun = argv.includes("--dry-run");
  const kinds = onlyKind ? [onlyKind as (typeof KINDS)[number]] : [...KINDS];

  let done = 0;
  let failed = 0;
  let bytes = 0;
  for (const kind of kinds) {
    const folder = path.join(process.cwd(), "public", "audio", kind);
    if (!existsSync(folder)) continue;
    const files = readdirSync(folder).filter((name) => name.endsWith(".mp3")).sort();
    for (const file of files) {
      const fullPath = path.join(folder, file);
      const size = statSync(fullPath).size;
      bytes += size;
      if (dryRun) {
        done += 1;
        continue;
      }
      const url = presignS3Url({
        config,
        kind,
        file,
        method: "PUT",
        expiresIn: 900,
      });
      const body = await Bun.file(fullPath).arrayBuffer();
      const response = await fetch(url, {
        method: "PUT",
        body,
        headers: { "Content-Type": "audio/mpeg" },
      });
      if (!response.ok) {
        failed += 1;
        const text = await response.text().catch(() => "");
        console.error(`${s3ObjectKey(kind, file)}: HTTP ${response.status} ${text.slice(0, 200)}`);
        continue;
      }
      done += 1;
      if (done % 25 === 0) {
        console.log(`Uploaded ${done} files so far...`);
      }
    }
  }
  const label = dryRun ? "Found" : "Uploaded";
  console.log(
    `${label} ${done} MP3 files, ${(bytes / 1024 / 1024).toFixed(2)} MB` +
      `${failed ? `; ${failed} failed` : ""}.`,
  );
  return failed > 0 ? 1 : 0;
}

process.exit(await main());
