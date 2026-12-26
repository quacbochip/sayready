import { describe, expect, test } from "bun:test";

import { GET as getAudioFile } from "@/app/api/audio/[kind]/[file]/route";
import { GET as getSignedAudio } from "@/app/api/audio/sign/route";
import { signAudioUrl } from "@/lib/audio-signing";
import { presignS3Url, s3Config, type S3Config } from "@/lib/s3-audio";

const CONFIG: S3Config = {
  endpoint: "s3.us-west-004.backblazeb2.com",
  region: "us-west-004",
  bucket: "saythi-audio",
  accessKeyId: "test-key-id",
  secretAccessKey: "test-secret-key",
};

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

async function withS3Env<T>(run: () => Promise<T> | T): Promise<T> {
  const names = [
    "S3_ENDPOINT",
    "S3_REGION",
    "S3_BUCKET_NAME",
    "S3_ACCESS_KEY_ID",
    "S3_SECRET_ACCESS_KEY",
  ] as const;
  const previous = names.map((name) => process.env[name]);
  process.env.S3_ENDPOINT = CONFIG.endpoint;
  process.env.S3_REGION = CONFIG.region;
  process.env.S3_BUCKET_NAME = CONFIG.bucket;
  process.env.S3_ACCESS_KEY_ID = CONFIG.accessKeyId;
  process.env.S3_SECRET_ACCESS_KEY = CONFIG.secretAccessKey;
  try {
    return await run();
  } finally {
    names.forEach((name, index) => {
      const value = previous[index];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    });
  }
}

describe("storage settings", () => {
  test("storage is off when any setting is missing", () => {
    expect(s3Config({} as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(
      s3Config({
        S3_ENDPOINT: "https://s3.us-west-004.backblazeb2.com",
        S3_REGION: "us-west-004",
        S3_BUCKET_NAME: "b",
        S3_ACCESS_KEY_ID: "c",
      } as unknown as NodeJS.ProcessEnv),
    ).toBeNull();
    expect(
      s3Config({
        S3_ENDPOINT: "https://s3.us-west-004.backblazeb2.com/",
        S3_REGION: "us-west-004",
        S3_BUCKET_NAME: "b",
        S3_ACCESS_KEY_ID: "c",
        S3_SECRET_ACCESS_KEY: "d",
      } as unknown as NodeJS.ProcessEnv),
    ).toEqual({
      endpoint: "s3.us-west-004.backblazeb2.com",
      region: "us-west-004",
      bucket: "b",
      accessKeyId: "c",
      secretAccessKey: "d",
    });
  });
});

describe("presigned links", () => {
  const file = "0123456789abcdef.mp3";

  test("link points at the private object with a short lifetime", () => {
    const url = presignS3Url({
      config: CONFIG,
      kind: "samples",
      file,
      expiresIn: 300,
      now: new Date("2026-01-02T03:04:05Z"),
    });
    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://s3.us-west-004.backblazeb2.com");
    expect(parsed.pathname).toBe(`/saythi-audio/samples/${file}`);
    expect(parsed.searchParams.get("X-Amz-Algorithm")).toBe("AWS4-HMAC-SHA256");
    expect(parsed.searchParams.get("X-Amz-Credential")).toBe(
      "test-key-id/20260102/us-west-004/s3/aws4_request",
    );
    expect(parsed.searchParams.get("X-Amz-Date")).toBe("20260102T030405Z");
    expect(parsed.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(parsed.searchParams.get("X-Amz-SignedHeaders")).toBe("host");
    expect(parsed.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
  });

  test("signature changes with the kind, file, lifetime or key", () => {
    const sign = (overrides: {
      kind?: "samples" | "guides";
      file?: string;
      expiresIn?: number;
      config?: S3Config;
    }) =>
      new URL(
        presignS3Url({
          config: overrides.config ?? CONFIG,
          kind: overrides.kind ?? "samples",
          file: overrides.file ?? file,
          expiresIn: overrides.expiresIn ?? 300,
          now: new Date("2026-01-02T03:04:05Z"),
        }),
      ).searchParams.get("X-Amz-Signature");

    const base = sign({});
    expect(sign({ kind: "guides" })).not.toBe(base);
    expect(sign({ file: "fedcba9876543210.mp3" })).not.toBe(base);
    expect(sign({ expiresIn: 60 })).not.toBe(base);
    expect(
      sign({ config: { ...CONFIG, secretAccessKey: "other-secret" } }),
    ).not.toBe(base);
  });

  test("lifetime is capped at 900 seconds", () => {
    const url = presignS3Url({
      config: CONFIG,
      kind: "questions",
      file,
      expiresIn: 99999,
    });
    expect(new URL(url).searchParams.get("X-Amz-Expires")).toBe("900");
  });
});

describe("audio route with remote storage", () => {
  const file = "0123456789abcdef.mp3";

  test("valid token redirects to a short-lived storage link", async () => {
    await withS3Env(async () => {
      const url = signAudioUrl("samples", "0123456789abcdef", nowSeconds() + 300);
      const response = await getAudioFile(
        new Request(`http://localhost${url}`),
        { params: Promise.resolve({ kind: "samples", file }) },
      );
      expect(response.status).toBe(307);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      const location = response.headers.get("location") ?? "";
      const parsed = new URL(location);
      expect(parsed.origin).toBe("https://s3.us-west-004.backblazeb2.com");
      expect(parsed.pathname).toBe(`/saythi-audio/samples/${file}`);
      expect(parsed.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
      expect(response.body).toBeNull();
    });
  });

  test("bad token still gets 403 and no redirect", async () => {
    await withS3Env(async () => {
      const response = await getAudioFile(
        new Request(`http://localhost/api/audio/samples/${file}?exp=9999999999&sig=${"0".repeat(64)}`),
        { params: Promise.resolve({ kind: "samples", file }) },
      );
      expect(response.status).toBe(403);
      expect(response.headers.get("location")).toBeNull();
    });
  });

  test("sign route accepts any valid key when storage is set", async () => {
    await withS3Env(async () => {
      const response = await getSignedAudio(
        new Request(
          "http://localhost/api/audio/sign?kind=samples&key=0000000000000000",
        ),
      );
      expect(response.status).toBe(200);
      const body = (await response.json()) as { url?: string };
      expect(body.url).toContain("/api/audio/samples/0000000000000000.mp3?");
    });
  });
});
