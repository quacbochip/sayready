import { describe, expect, test } from "bun:test";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

import { NextRequest } from "next/server";

import { GET as getAudioFile } from "@/app/api/audio/[kind]/[file]/route";
import { GET as getSignedAudio } from "@/app/api/audio/sign/route";
import {
  audioUrlTtlSeconds,
  isAudioKey,
  isAudioKind,
  signAudioUrl,
  verifyAudioToken,
} from "@/lib/audio-signing";
import { examinerText } from "@/lib/examiner-text";
import { guideConversations } from "@/lib/guide-samples";
import { guideAudioKey, questionAudioKey } from "@/lib/question-audio";
import { createBuiltInTests } from "@/lib/tests/builtinTests";
import proxy from "@/proxy";

const QUESTION_TEXT = examinerText(createBuiltInTests()[0].questions[0]);
const QUESTION_KEY = questionAudioKey(QUESTION_TEXT);
const QUESTION_FILE = `${QUESTION_KEY}.mp3`;
const QUESTION_PATH = path.join(
  process.cwd(),
  "public",
  "audio",
  "questions",
  QUESTION_FILE,
);

const GUIDE = guideConversations()[0];
const GUIDE_KEY = guideAudioKey(GUIDE.question, GUIDE.answer);
const GUIDE_FILE = `${GUIDE_KEY}.mp3`;
const GUIDE_PATH = path.join(
  process.cwd(),
  "public",
  "audio",
  "guides",
  GUIDE_FILE,
);

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

function tokenFromUrl(url: string): { exp: string; sig: string } {
  const parsed = new URL(url, "http://localhost");
  return {
    exp: parsed.searchParams.get("exp") ?? "",
    sig: parsed.searchParams.get("sig") ?? "",
  };
}

function callFileRoute(
  kind: string,
  file: string,
  query: string,
  headers?: Record<string, string>,
): Promise<Response> {
  const request = new Request(
    `http://localhost/api/audio/${kind}/${file}${query}`,
    { headers },
  );
  return getAudioFile(request, { params: Promise.resolve({ kind, file }) });
}

describe("signed audio links", () => {
  test("a fresh signed link passes the token check", () => {
    const exp = nowSeconds() + 300;
    const url = signAudioUrl("questions", QUESTION_KEY, exp);
    expect(url.startsWith(`/api/audio/questions/${QUESTION_FILE}?`)).toBe(true);
    const { exp: expParam, sig } = tokenFromUrl(url);
    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: expParam,
        sig,
      }),
    ).toBe(true);
    const guideExp = nowSeconds() + 300;
    const guide = tokenFromUrl(signAudioUrl("guides", GUIDE_KEY, guideExp));
    expect(
      verifyAudioToken({
        kind: "guides",
        file: GUIDE_FILE,
        exp: guide.exp,
        sig: guide.sig,
      }),
    ).toBe(true);
    expect(
      verifyAudioToken({
        kind: "guides",
        file: GUIDE_FILE,
        exp: expParam,
        sig,
      }),
    ).toBe(false);
  });

  test("a changed signature, key, kind or expiry fails the token check", () => {
    const exp = nowSeconds() + 300;
    const { exp: expParam, sig } = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, exp),
    );
    const badSig = (sig[0] === "0" ? "1" : "0") + sig.slice(1);

    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: expParam,
        sig: badSig,
      }),
    ).toBe(false);
    expect(
      verifyAudioToken({
        kind: "questions",
        file: GUIDE_FILE,
        exp: expParam,
        sig,
      }),
    ).toBe(false);
    expect(
      verifyAudioToken({
        kind: "guides",
        file: QUESTION_FILE,
        exp: expParam,
        sig,
      }),
    ).toBe(false);
    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: String(exp + 1),
        sig,
      }),
    ).toBe(false);
  });

  test("an expired or very long-lived link fails the token check", () => {
    const now = nowSeconds();
    const expired = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, now - 1),
    );
    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: expired.exp,
        sig: expired.sig,
        now,
      }),
    ).toBe(false);
    const farFuture = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, now + 3600),
    );
    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: farFuture.exp,
        sig: farFuture.sig,
        now,
      }),
    ).toBe(false);
    expect(
      verifyAudioToken({
        kind: "questions",
        file: QUESTION_FILE,
        exp: null,
        sig: null,
        now,
      }),
    ).toBe(false);
  });

  test("file names with folders or other names are rejected", () => {
    expect(isAudioKey(QUESTION_KEY)).toBe(true);
    expect(isAudioKey("../questions/abc")).toBe(false);
    expect(isAudioKind("questions")).toBe(true);
    expect(isAudioKind("guides")).toBe(true);
    expect(isAudioKind("samples")).toBe(true);
    expect(isAudioKind("other")).toBe(false);
    const { exp, sig } = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, nowSeconds() + 300),
    );
    expect(
      verifyAudioToken({
        kind: "questions",
        file: "../questions/x.mp3",
        exp,
        sig,
      }),
    ).toBe(false);
  });

  test("link lifetime is short and stays inside safe limits", () => {
    const previous = process.env.AUDIO_URL_TTL_SECONDS;
    try {
      delete process.env.AUDIO_URL_TTL_SECONDS;
      expect(audioUrlTtlSeconds()).toBe(300);
      process.env.AUDIO_URL_TTL_SECONDS = "5";
      expect(audioUrlTtlSeconds()).toBe(30);
      process.env.AUDIO_URL_TTL_SECONDS = "999999";
      expect(audioUrlTtlSeconds()).toBe(900);
      process.env.AUDIO_URL_TTL_SECONDS = "120";
      expect(audioUrlTtlSeconds()).toBe(120);
    } finally {
      if (previous === undefined) delete process.env.AUDIO_URL_TTL_SECONDS;
      else process.env.AUDIO_URL_TTL_SECONDS = previous;
    }
  });
});

describe("GET /api/audio/sign", () => {
  test("returns a signed link that serves the MP3 file", async () => {
    const signResponse = await getSignedAudio(
      new Request(
        `http://localhost/api/audio/sign?kind=questions&key=${QUESTION_KEY}`,
      ),
    );
    expect(signResponse.status).toBe(200);
    expect(signResponse.headers.get("cache-control")).toBe("no-store");
    const body = (await signResponse.json()) as {
      url?: string;
      expiresAt?: number;
    };
    expect(typeof body.url).toBe("string");
    expect(typeof body.expiresAt).toBe("number");
    const ttl = (body.expiresAt ?? 0) - nowSeconds();
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(900);

    const audioResponse = await getAudioFile(
      new Request(`http://localhost${body.url}`),
      {
        params: Promise.resolve({ kind: "questions", file: QUESTION_FILE }),
      },
    );
    expect(audioResponse.status).toBe(200);
    expect(audioResponse.headers.get("content-type")).toBe("audio/mpeg");
    expect(audioResponse.headers.get("accept-ranges")).toBe("bytes");
    expect(audioResponse.headers.get("cache-control")).toBe("private, no-store");
    const bytes = new Uint8Array(await audioResponse.arrayBuffer());
    expect(bytes.byteLength).toBe(statSync(QUESTION_PATH).size);
    expect(Buffer.from(bytes)).toEqual(readFileSync(QUESTION_PATH));
  });

  test("serves guide MP3 files too", async () => {
    const signResponse = await getSignedAudio(
      new Request(`http://localhost/api/audio/sign?kind=guides&key=${GUIDE_KEY}`),
    );
    expect(signResponse.status).toBe(200);
    const { url } = (await signResponse.json()) as { url: string };
    const audioResponse = await getAudioFile(
      new Request(`http://localhost${url}`),
      { params: Promise.resolve({ kind: "guides", file: GUIDE_FILE }) },
    );
    expect(audioResponse.status).toBe(200);
    const bytes = new Uint8Array(await audioResponse.arrayBuffer());
    expect(Buffer.from(bytes)).toEqual(readFileSync(GUIDE_PATH));
  });

  test("rejects bad input and missing files", async () => {
    const badKind = await getSignedAudio(
      new Request(
        `http://localhost/api/audio/sign?kind=other&key=${QUESTION_KEY}`,
      ),
    );
    expect(badKind.status).toBe(400);
    const badKey = await getSignedAudio(
      new Request("http://localhost/api/audio/sign?kind=questions&key=../x"),
    );
    expect(badKey.status).toBe(400);
    const missing = await getSignedAudio(
      new Request(
        "http://localhost/api/audio/sign?kind=questions&key=0000000000000000",
      ),
    );
    expect(missing.status).toBe(404);
  });
});

describe("GET /api/audio/[kind]/[file]", () => {
  test("refuses requests without a valid token", async () => {
    const none = await callFileRoute("questions", QUESTION_FILE, "");
    expect(none.status).toBe(403);
    const tampered = await callFileRoute(
      "questions",
      QUESTION_FILE,
      "?exp=9999999999&sig=" + "0".repeat(64),
    );
    expect(tampered.status).toBe(403);
    const { exp, sig } = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, nowSeconds() - 10),
    );
    const expired = await callFileRoute(
      "questions",
      QUESTION_FILE,
      `?exp=${exp}&sig=${sig}`,
    );
    expect(expired.status).toBe(403);
  });

  test("returns 404 for a bad kind or a bad file name", async () => {
    const { exp, sig } = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, nowSeconds() + 300),
    );
    const badKind = await callFileRoute(
      "other",
      QUESTION_FILE,
      `?exp=${exp}&sig=${sig}`,
    );
    expect(badKind.status).toBe(404);
    const badFile = await callFileRoute(
      "questions",
      "not-a-file.mp3",
      `?exp=${exp}&sig=${sig}`,
    );
    expect(badFile.status).toBe(404);
  });

  test("supports byte ranges for streaming on phones", async () => {
    const { exp, sig } = tokenFromUrl(
      signAudioUrl("questions", QUESTION_KEY, nowSeconds() + 300),
    );
    const query = `?exp=${exp}&sig=${sig}`;
    const full = readFileSync(QUESTION_PATH);
    const size = full.byteLength;

    const first = await callFileRoute("questions", QUESTION_FILE, query, {
      Range: "bytes=0-99",
    });
    expect(first.status).toBe(206);
    expect(first.headers.get("content-range")).toBe(`bytes 0-99/${size}`);
    expect(first.headers.get("content-length")).toBe("100");
    const firstBytes = Buffer.from(await first.arrayBuffer());
    expect(firstBytes).toEqual(full.subarray(0, 100));

    const tail = await callFileRoute("questions", QUESTION_FILE, query, {
      Range: "bytes=-10",
    });
    expect(tail.status).toBe(206);
    expect(tail.headers.get("content-range")).toBe(
      `bytes ${size - 10}-${size - 1}/${size}`,
    );
    expect(Buffer.from(await tail.arrayBuffer())).toEqual(full.subarray(size - 10));

    const open = await callFileRoute("questions", QUESTION_FILE, query, {
      Range: `bytes=${size - 20}-`,
    });
    expect(open.status).toBe(206);
    expect(Buffer.from(await open.arrayBuffer())).toEqual(full.subarray(size - 20));

    const invalid = await callFileRoute("questions", QUESTION_FILE, query, {
      Range: `bytes=${size + 10}-`,
    });
    expect(invalid.status).toBe(416);
    expect(invalid.headers.get("content-range")).toBe(`bytes */${size}`);
  });
});

describe("direct /audio paths are blocked", () => {
  test("the static MP3 path returns 404", async () => {
    const request = new NextRequest(
      `http://localhost/audio/questions/${QUESTION_FILE}`,
    );
    const response = await proxy(request, {} as never);
    expect(response?.status).toBe(404);
    expect(response?.headers.get("cache-control")).toBe("no-store");
  });

  test("guide MP3 paths and other spellings return 404", async () => {
    for (const pathname of [
      `/audio/guides/${GUIDE_FILE}`,
      `/audio/questions/${QUESTION_KEY.toUpperCase()}.MP3`,
      "/audio/",
    ]) {
      const response = await proxy(
        new NextRequest(`http://localhost${pathname}`),
        {} as never,
      );
      expect(response?.status).toBe(404);
    }
  });

  test("other pages pass through", async () => {
    const response = await proxy(
      new NextRequest("http://localhost/test"),
      {} as never,
    );
    expect(response?.status).not.toBe(404);
  });
});
