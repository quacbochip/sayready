import { describe, expect, test } from "bun:test";
import { statSync } from "node:fs";
import path from "node:path";

import { GET as getAudioFile } from "@/app/api/audio/[kind]/[file]/route";
import { GET as getSignedAudio } from "@/app/api/audio/sign/route";
import {
  bandSampleAudioKey,
  bandSampleConversation,
  bandSamples,
  bandSampleTurns,
  sampleBandForOverall,
  type BandSampleBand,
} from "@/lib/band-samples";

function audioPath(band: BandSampleBand): string {
  const key = bandSampleAudioKey(bandSampleConversation(band));
  return path.join(process.cwd(), "public", "audio", "samples", `${key}.mp3`);
}

describe("sample band picker", () => {
  test("below 6 shows band 6, 6 to below 7 shows band 7, 7 and up shows band 8", () => {
    expect(sampleBandForOverall(0)).toBe(6);
    expect(sampleBandForOverall(4.5)).toBe(6);
    expect(sampleBandForOverall(5)).toBe(6);
    expect(sampleBandForOverall(5.5)).toBe(6);
    expect(sampleBandForOverall(6)).toBe(7);
    expect(sampleBandForOverall(6.5)).toBe(7);
    expect(sampleBandForOverall(7)).toBe(8);
    expect(sampleBandForOverall(7.5)).toBe(8);
    expect(sampleBandForOverall(9)).toBe(8);
    expect(sampleBandForOverall(Number.NaN)).toBe(6);
  });
});

describe("band sample conversations", () => {
  test("bands 6, 7 and 8 have parts 1 to 3 with examiner and candidate turns", () => {
    const samples = bandSamples();
    expect(samples.map((sample) => sample.band)).toEqual([6, 7, 8]);
    for (const sample of samples) {
      expect(sample.parts.map((part) => part.part)).toEqual([1, 2, 3]);
      const turns = bandSampleTurns(sample);
      expect(turns.length).toBeGreaterThanOrEqual(8);
      expect(turns[0].speaker).toBe("examiner");
      expect(turns[1].speaker).toBe("candidate");
      expect(turns.every((turn) => turn.text.trim().length > 10)).toBe(true);
    }
  });

  test("each band has a non-empty MP3 file", () => {
    for (const band of [6, 7, 8] as const) {
      const file = audioPath(band);
      expect(statSync(file).size).toBeGreaterThan(1000);
    }
  });

  test("sample MP3 files are served through signed links only", async () => {
    for (const band of [6, 7, 8] as const) {
      const key = bandSampleAudioKey(bandSampleConversation(band));
      const sign = await getSignedAudio(
        new Request(
          `http://localhost/api/audio/sign?kind=samples&key=${key}`,
        ),
      );
      expect(sign.status).toBe(200);
      const { url } = (await sign.json()) as { url: string };
      const audio = await getAudioFile(
        new Request(`http://localhost${url}`),
        { params: Promise.resolve({ kind: "samples", file: `${key}.mp3` }) },
      );
      expect(audio.status).toBe(200);
      expect(audio.headers.get("content-type")).toBe("audio/mpeg");
      const bytes = new Uint8Array(await audio.arrayBuffer());
      expect(bytes.byteLength).toBe(statSync(audioPath(band)).size);
    }
  });
});
