import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { examinerText } from "@/lib/examiner-text";
import { guideConversations } from "@/lib/guide-samples";
import {
  guideAudioKey,
  guideAudioPath,
  questionAudioKey,
  questionAudioPath,
} from "@/lib/question-audio";
import { createBuiltInTests } from "@/lib/tests/builtinTests";

const AUDIO_DIR = path.join(process.cwd(), "public", "audio", "questions");
const GUIDE_AUDIO_DIR = path.join(process.cwd(), "public", "audio", "guides");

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

  test("guide audio path follows the question and answer text", () => {
    const question = "Where do you live?";
    const answer = "I live in a small apartment.";
    expect(guideAudioPath(question, answer)).toBe(
      `/audio/guides/${guideAudioKey(question, answer)}.mp3`,
    );
    expect(guideAudioKey(question, answer)).toMatch(/^[0-9a-f]{16}$/);
    expect(guideAudioKey(question, "Another answer.")).not.toBe(
      guideAudioKey(question, answer),
    );
  });

  test("every fixed guide example has a non-empty static MP3 file", () => {
    const missing: string[] = [];
    for (const guide of guideConversations()) {
      const file = path.join(
        GUIDE_AUDIO_DIR,
        `${guideAudioKey(guide.question, guide.answer)}.mp3`,
      );
      if (!existsSync(file) || statSync(file).size < 1000) {
        missing.push(guide.id);
      }
    }
    expect(missing).toEqual([]);
  });
});
