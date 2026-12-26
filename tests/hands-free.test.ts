import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

import {
  PART2_PREP_LINE,
  PART2_SPEAK_LINE,
  turnStateFor,
} from "@/lib/hands-free";
import { questionAudioKey } from "@/lib/question-audio";
import { createSilenceDetector } from "@/lib/silence-detector";

describe("hands-free turn flow", () => {
  test("Part 2 uses the real examiner lines", () => {
    expect(PART2_PREP_LINE).toBe(
      "You have one minute to prepare. You can make some notes if you wish.",
    );
    expect(PART2_SPEAK_LINE).toBe("Please start speaking now.");
  });

  test("each fixed examiner line has a non-empty static MP3 file", () => {
    for (const line of [PART2_PREP_LINE, PART2_SPEAK_LINE]) {
      const file = path.join(
        process.cwd(),
        "public",
        "audio",
        "questions",
        `${questionAudioKey(line)}.mp3`,
      );
      expect(existsSync(file)).toBe(true);
      if (existsSync(file)) expect(statSync(file).size).toBeGreaterThan(1000);
    }
  });

  test("turn banner follows the question and answer turns", () => {
    expect(turnStateFor({ step: "typed", phase: "idle", speaking: false })).toBeNull();
    expect(
      turnStateFor({ step: "ready", phase: "idle", speaking: true }),
    ).toBe("examiner");
    expect(
      turnStateFor({ step: "cue", phase: "idle", speaking: false }),
    ).toBe("examiner");
    expect(
      turnStateFor({ step: "prep", phase: "idle", speaking: false }),
    ).toBe("prep");
    expect(
      turnStateFor({ step: "ready", phase: "idle", speaking: false }),
    ).toBe("you-ready");
    expect(
      turnStateFor({ step: "ready", phase: "recording", speaking: false }),
    ).toBe("you-speaking");
    expect(
      turnStateFor({ step: "ready", phase: "transcribing", speaking: false }),
    ).toBe("you-review");
    expect(
      turnStateFor({ step: "ready", phase: "review", speaking: false }),
    ).toBe("you-review");
  });
});

describe("silence detector", () => {
  const options = {
    speechThreshold: 0.02,
    speechStartMs: 150,
    silenceStopMs: 2000,
    noSpeechMs: 7000,
  };

  test("stops when the answer goes quiet for long enough", () => {
    const detector = createSilenceDetector(options);
    expect(detector.push(0.1, 100)).toBe("continue");
    expect(detector.push(0.1, 200)).toBe("continue");
    expect(detector.push(0.1, 300)).toBe("continue");
    expect(detector.speechDetected).toBe(true);
    expect(detector.push(0.005, 1000)).toBe("continue");
    expect(detector.push(0.005, 2200)).toBe("continue");
    expect(detector.push(0.005, 2300)).toBe("stop");
  });

  test("keeps recording through a short pause", () => {
    const detector = createSilenceDetector(options);
    detector.push(0.12, 100);
    detector.push(0.12, 300);
    expect(detector.push(0, 1500)).toBe("continue");
    detector.push(0.12, 1800);
    expect(detector.push(0, 3500)).toBe("continue");
    expect(detector.push(0, 3900)).toBe("stop");
  });

  test("stops when nothing is said at all", () => {
    const detector = createSilenceDetector(options);
    expect(detector.push(0, 100)).toBe("continue");
    expect(detector.push(0, 6900)).toBe("continue");
    expect(detector.push(0, 7000)).toBe("stop");
    expect(detector.speechDetected).toBe(false);
  });

  test("a short click does not count as speech", () => {
    const detector = createSilenceDetector(options);
    detector.push(0.5, 100);
    detector.push(0, 200);
    expect(detector.speechDetected).toBe(false);
    expect(detector.push(0, 7000)).toBe("stop");
  });
});
