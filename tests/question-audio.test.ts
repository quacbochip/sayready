import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { examinerText } from "@/lib/examiner-text";
import { questionAudioKey, questionAudioPath } from "@/lib/question-audio";
import { createBuiltInTests } from "@/lib/tests/builtinTests";

const AUDIO_DIR = path.join(process.cwd(), "public", "audio", "questions");

describe("static question audio", () => {
  test("audio key is a stable 16-char hex string that follows the text", () => {
    const first = questionAudioKey("What do you usually do to relax at the weekend?");
    expect(first).toMatch(/^[0-9a-f]{16}$/);
    expect(questionAudioKey("  What do you usually do to relax at the weekend?  ")).toBe(first);
    expect(questionAudioKey("What do you usually do to relax at the weekend?!")).not.toBe(first);
  });

  test("audio path points to the static MP3 folder", () => {
    const text = "What do you usually do to relax at the weekend?";
    expect(questionAudioPath(text)).toBe(`/audio/questions/${questionAudioKey(text)}.mp3`);
  });

  test("every built-in question has a non-empty static MP3 file", () => {
    const missing: string[] = [];
    for (const test of createBuiltInTests()) {
      for (const question of test.questions) {
        const file = path.join(
          AUDIO_DIR,
          `${questionAudioKey(examinerText(question))}.mp3`,
        );
        if (!existsSync(file) || statSync(file).size < 1000) {
          missing.push(`${test.id}/${question.id}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
