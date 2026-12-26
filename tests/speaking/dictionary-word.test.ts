import { describe, expect, test } from "bun:test";

import { isEnglishWord, wordAtOffset } from "@/lib/dictionary/word-at";

describe("tap-to-define word hit", () => {
  const text = "I usually go for a walk at the weekend.";

  test("finds the word at a caret inside the word", () => {
    const start = text.indexOf("walk");
    expect(wordAtOffset(text, start + 2)).toEqual({
      word: "walk",
      start,
      end: start + 4,
    });
  });

  test("finds the word when the caret sits after it", () => {
    const start = text.indexOf("weekend");
    expect(wordAtOffset(text, start + 7)?.word).toBe("weekend");
    expect(wordAtOffset(text, text.length)?.word).toBe("weekend");
  });

  test("keeps apostrophes and hyphens inside a word", () => {
    const contraction = "I don't know.";
    expect(wordAtOffset(contraction, 5)?.word).toBe("don't");
    const compound = "A well-known place.";
    expect(wordAtOffset(compound, 6)?.word).toBe("well-known");
  });

  test("returns null on spaces and punctuation", () => {
    expect(wordAtOffset(" hello", 0)).toBeNull();
    expect(wordAtOffset("...", 1)).toBeNull();
    expect(wordAtOffset("", 0)).toBeNull();
  });

  test("rejects short tokens and common Vietnamese words", () => {
    expect(isEnglishWord("a")).toBe(false);
    expect(isEnglishWord("la")).toBe(false);
    expect(isEnglishWord("the")).toBe(false);
    expect(isEnglishWord("weekend")).toBe(true);
  });
});
