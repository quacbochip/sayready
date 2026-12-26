import { createHash, createHmac } from "node:crypto";

import type { AudioKind } from "@/lib/question-audio";

/**
 * S3-compatible storage settings for private MP3 files (for example Backblaze
 * B2). All five values come from environment variables. When any value is
 * missing, storage is off and the app serves the MP3 files from public/audio on
 * disk instead.
 */
export interface S3Config {
  /** Bucket endpoint, for example "s3.us-west-004.backblazeb2.com". */
  endpoint: string;
  /** Bucket region, for example "us-west-004". */
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

const S3_SERVICE = "s3";
const MAX_PRESIGN_SECONDS = 900;

/** Turns an endpoint URL or host into a bare host name. */
export function s3EndpointHost(endpoint: string): string {
  return endpoint
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

/** Reads the storage settings from the environment. Returns null when off. */
export function s3Config(env: NodeJS.ProcessEnv = process.env): S3Config | null {
  const endpoint = env.S3_ENDPOINT?.trim();
  const region = env.S3_REGION?.trim();
  const bucket = env.S3_BUCKET_NAME?.trim();
  const accessKeyId = env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.S3_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !region || !bucket || !accessKeyId || !secretAccessKey) {
    return null;
  }
  return {
    endpoint: s3EndpointHost(endpoint),
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
  };
}

/** True when the app should use remote storage instead of local MP3 files. */
export function s3Enabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return s3Config(env) !== null;
}

/** Object key inside the bucket, for example "samples/0123456789abcdef.mp3". */
export function s3ObjectKey(kind: AudioKind, file: string): string {
  return `${kind}/${file}`;
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key: Buffer | string, value: string): Buffer {
  return createHmac("sha256", key).update(value, "utf8").digest();
}

function amzDate(now: Date): { date: string; timestamp: string } {
  const timestamp = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { date: timestamp.slice(0, 8), timestamp };
}

/** HTTP methods that can be signed for one private object. */
export type S3Method = "GET" | "HEAD" | "PUT" | "DELETE";

/**
 * Builds a short-lived link for one object key (AWS SigV4 query signing).
 * The bucket stays private. The link works only for the method and time given.
 */
export function presignS3ObjectUrl(input: {
  config: S3Config;
  objectKey: string;
  method?: S3Method;
  expiresIn: number;
  now?: Date;
}): string {
  const { config, objectKey } = input;
  const method = input.method ?? "GET";
  const expiresIn = Math.max(
    1,
    Math.min(MAX_PRESIGN_SECONDS, Math.floor(input.expiresIn)),
  );
  const now = input.now ?? new Date();
  const { date, timestamp } = amzDate(now);
  const host = s3EndpointHost(config.endpoint);
  const canonicalUri = `/${encodeRfc3986(config.bucket)}/${objectKey
    .split("/")
    .map(encodeRfc3986)
    .join("/")}`;
  const scope = `${date}/${config.region}/${S3_SERVICE}/aws4_request`;
  const query: [string, string][] = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${config.accessKeyId}/${scope}`],
    ["X-Amz-Date", timestamp],
    ["X-Amz-Expires", String(expiresIn)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  const canonicalQuery = query
    .map(([key, value]) => `${encodeRfc3986(key)}=${encodeRfc3986(value)}`)
    .sort()
    .join("&");
  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQuery,
    `host:${host}`,
    "",
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    timestamp,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${config.secretAccessKey}`, date), config.region), S3_SERVICE),
    "aws4_request",
  );
  const signature = createHmac("sha256", signingKey)
    .update(stringToSign, "utf8")
    .digest("hex");
  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

/**
 * Builds a short-lived link for one examiner MP3 object under questions,
 * guides or samples.
 */
export function presignS3Url(input: {
  config: S3Config;
  kind: AudioKind;
  file: string;
  method?: S3Method;
  expiresIn: number;
  now?: Date;
}): string {
  const { config, kind, file, method, expiresIn, now } = input;
  return presignS3ObjectUrl({
    config,
    objectKey: s3ObjectKey(kind, file),
    method,
    expiresIn,
    now,
  });
}
