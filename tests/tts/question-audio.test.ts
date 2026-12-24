import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";

import { getQuestion } from "@/lib/questions";

// The audio modules import "server-only", which throws outside a server bundle.
// Mock that marker before loading them. No network call is made: fetch is faked.
mock.module("server-only", () => ({}));
const { examinerText } = await import("@/lib/examiner-text");
const {
  audioCacheKey,
  getAudioForText,
  getQuestionAudio,
} = await import("@/lib/tts/question-audio");
const { questionVoiceModel } = await import("@/lib/tts/provider");

const FAKE_MP3 = new Uint8Array([0x49, 0x44, 0x33, 1, 2, 3, 4]);
const realFetch = globalThis.fetch;
const savedKey = process.env.DEEPGRAM_API_KEY;
const savedModel = process.env.QUESTION_VOICE_MODEL;
let fetchCalls = 0;
let fetchStatus = 200;

beforeAll(() => {
  delete process.env.DATABASE_URL;
  delete process.env.QUESTION_VOICE_MODEL;
  process.env.DEEPGRAM_API_KEY = "test-key";
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    fetchCalls += 1;
    const url = String(input);
    expect(url).toContain("api.deepgram.com/v1/speak");
    expect(url).toContain(`model=${questionVoiceModel()}`);
    expect(url).toContain("encoding=mp3");
    const headers = new Headers(init?.headers);
    expect(headers.get("authorization")).toBe("Token test-key");
    const body = JSON.parse(String(init?.body)) as { text: string };
    expect(body.text.length).toBeGreaterThan(0);
    return new Response(fetchStatus === 200 ? FAKE_MP3 : null, {
      status: fetchStatus,
      headers: { "Content-Type": "audio/mpeg" },
    });
  }) as typeof fetch;
});

afterAll(() => {
  globalThis.fetch = realFetch;
  if (savedKey === undefined) delete process.env.DEEPGRAM_API_KEY;
  else process.env.DEEPGRAM_API_KEY = savedKey;
  if (savedModel === undefined) delete process.env.QUESTION_VOICE_MODEL;
  else process.env.QUESTION_VOICE_MODEL = savedModel;
});

describe("examiner audio cache", () => {
  test("examinerText reads a prompt and a Part 2 cue card", () => {
    const part1 = getQuestion("p1-relax");
    const part2 = getQuestion("p2-skill");
    expect(part1 && examinerText(part1)).toBe(
      "What do you usually do to relax at the weekend?",
    );
    expect(part2 && examinerText(part2)).toContain("You should say:");
    expect(part2 && examinerText(part2)).toContain("what the skill was");
  });

  test("cache key is stable and changes with text or voice", () => {
    const first = audioCacheKey("Hello there.", "aura-2-pandora-en");
    expect(first).toHaveLength(40);
    expect(audioCacheKey("Hello there.", "aura-2-pandora-en")).toBe(first);
    expect(audioCacheKey("Hello there!", "aura-2-pandora-en")).not.toBe(first);
    expect(audioCacheKey("Hello there.", "aura-2-draco-en")).not.toBe(first);
  });

  test("makes one MP3 then serves it from the cache", async () => {
    fetchStatus = 200;
    const before = fetchCalls;
    const text = "What is a meal you often cook or eat at home?";
    const first = await getAudioForText(text);
    const second = await getAudioForText(text);
    expect(first).toEqual(FAKE_MP3);
    expect(second).toEqual(FAKE_MP3);
    expect(fetchCalls - before).toBe(1);
  });

  test("returns null when the provider fails and does not cache the failure", async () => {
    const text = "Describe a short trip you took to a place near your home.";
    fetchStatus = 500;
    expect(await getAudioForText(text)).toBeNull();
    fetchStatus = 200;
    expect(await getAudioForText(text)).toEqual(FAKE_MP3);
  });

  test("getQuestionAudio serves a default test question and rejects unknown ones", async () => {
    fetchStatus = 200;
    const before = fetchCalls;
    const first = await getQuestionAudio("default", "p1-relax");
    expect(first?.contentType).toBe("audio/mpeg");
    expect(first?.audio).toEqual(FAKE_MP3);
    await getQuestionAudio("default", "p1-relax");
    expect(fetchCalls - before).toBe(1);
    expect(await getQuestionAudio("missing-test", "p1-relax")).toBeNull();
    expect(await getQuestionAudio("default", "missing-question")).toBeNull();
  });
});
