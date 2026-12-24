import { readFile } from "node:fs/promises";

import { NextResponse } from "next/server";

import {
  audioFilePath,
  audioKeyFromFile,
  isAudioKind,
  verifyAudioToken,
} from "@/lib/audio-signing";

interface RouteParams {
  params: Promise<{ kind: string; file: string }>;
}

const NO_STORE = "private, no-store";

function errorResponse(status: number, error: string): NextResponse {
  return NextResponse.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": NO_STORE,
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

function toArrayBuffer(data: Buffer): ArrayBuffer {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

function parseByteRange(
  header: string | null,
  size: number,
): { start: number; end: number } | "invalid" | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return "invalid";
  const rawStart = match[1] ?? "";
  const rawEnd = match[2] ?? "";
  if (!rawStart && !rawEnd) return "invalid";
  let start: number;
  let end: number;
  if (!rawStart) {
    const suffix = Number(rawEnd);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return "invalid";
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
      return "invalid";
    }
    if (start >= size) return "invalid";
    end = Math.min(end, size - 1);
    if (end < start) return "invalid";
  }
  if (size === 0) return "invalid";
  return { start, end };
}

/**
 * GET /api/audio/[kind]/[file]?exp=...&sig=... serves one MP3 file only when
 * the short-lived token is valid. It supports byte ranges so phone browsers
 * can stream and seek the audio.
 */
export async function GET(
  request: Request,
  { params }: RouteParams,
): Promise<Response> {
  const { kind, file } = await params;
  const key = isAudioKind(kind) ? audioKeyFromFile(file) : null;
  if (!isAudioKind(kind) || !key) return errorResponse(404, "Not found.");

  const { searchParams } = new URL(request.url);
  const valid = verifyAudioToken({
    kind,
    file,
    exp: searchParams.get("exp"),
    sig: searchParams.get("sig"),
  });
  if (!valid) return errorResponse(403, "This audio link is invalid or expired.");

  let data: Buffer;
  try {
    data = await readFile(audioFilePath(kind, key));
  } catch {
    return errorResponse(404, "Not found.");
  }

  const headers = new Headers({
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": NO_STORE,
    "Content-Disposition": `inline; filename="${file}"`,
    "X-Content-Type-Options": "nosniff",
  });

  const range = parseByteRange(request.headers.get("range"), data.byteLength);
  if (range === "invalid") {
    headers.set("Content-Range", `bytes */${data.byteLength}`);
    return new Response(null, { status: 416, headers });
  }

  if (range) {
    const slice = data.subarray(range.start, range.end + 1);
    headers.set(
      "Content-Range",
      `bytes ${range.start}-${range.end}/${data.byteLength}`,
    );
    headers.set("Content-Length", String(slice.byteLength));
    return new Response(toArrayBuffer(slice), { status: 206, headers });
  }

  headers.set("Content-Length", String(data.byteLength));
  return new Response(toArrayBuffer(data), { status: 200, headers });
}
