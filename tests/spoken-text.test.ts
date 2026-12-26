import { describe, expect, test } from "bun:test";

import { guideConversations } from "@/lib/guide-samples";
import { guideAudioKey } from "@/lib/question-audio";
import { speechText } from "@/lib/speech-text";

const CHANGED_NAMES = /Ho Chi Minh|Ha Noi|Da Nang/;

describe("speech text", () => {
  test("Ho Chi Minh City gets an English-friendly spelling for the voice", () => {
    const text =
      "Take my cousin as an example: she works in Ho Chi Minh City and earns more.";
    expect(speechText(text)).toBe(
      "Take my cousin as an example: she works in Ho Chee Ming City and earns more.",
    );
  });

  test("Ha Noi and Da Nang get English-friendly spellings for the voice", () => {
    const text = "A family from Ha Noi can go to Da Nang by train.";
    expect(speechText(text)).toBe(
      "A family from Hah Noy can go to Dah Nang by train.",
    );
  });

  test("other guide text is not changed", () => {
    for (const guide of guideConversations()) {
      if (CHANGED_NAMES.test(`${guide.question}\n${guide.answer}`)) continue;
      expect(speechText(guide.question)).toBe(guide.question);
      expect(speechText(guide.answer)).toBe(guide.answer);
    }
  });

  test("the guide audio key follows the spoken text", () => {
    const plain = guideAudioKey("Is it better to live in a city?", "Ho Chi Minh City is busy.");
    const spoken = guideAudioKey(
      "Is it better to live in a city?",
      "Ho Chee Ming City is busy.",
    );
    expect(plain).toBe(spoken);
    expect(guideAudioKey("Where do you live?", "I live in Da Nang.")).toBe(
      guideAudioKey("Where do you live?", "I live in Dah Nang."),
    );
  });
});
