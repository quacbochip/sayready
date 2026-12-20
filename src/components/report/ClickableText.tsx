"use client";

import type { ReactElement } from "react";

import { useDictionary } from "./DictionaryProvider";

/** Common Vietnamese words that have no diacritics, so they are not tapped. */
const NON_ENGLISH = new Set(
  "ban la co the cho va mot nhung cua trong voi hay khong duoc nay khi thi ma da se dang rat hon nhu de tu den ra vao len xuong cung chi con anh em toi minh ho do o a".split(
    " ",
  ),
);

function isEnglishWord(token: string): boolean {
  if (token.length < 2 || token.length > 24) return false;
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(token)) return false;
  if (!/[aeiouyAEIOUY]/.test(token)) return false;
  if (NON_ENGLISH.has(token.toLowerCase())) return false;
  return true;
}

function sentenceAt(text: string, index: number): string {
  let start = 0;
  let end = text.length;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (/[.!?]/.test(text[i])) {
      start = i + 1;
      break;
    }
  }
  for (let i = index; i < text.length; i += 1) {
    if (/[.!?]/.test(text[i])) {
      end = i + 1;
      break;
    }
  }
  return text.slice(start, end).trim();
}

const PART_PATTERN = /([A-Za-z][A-Za-z'-]*)/g;

function splitPieces(text: string): { part: string; start: number }[] {
  let offset = 0;
  return text.split(PART_PATTERN).map((part) => {
    const start = offset;
    offset += part.length;
    return { part, start };
  });
}

/** Props for report text where each English word opens the word popup. */
export interface ClickableTextProps {
  text: string;
  tone?: "light" | "dark";
}

/** Renders report text with tappable English words. */
export function ClickableText({
  text,
  tone = "light",
}: ClickableTextProps): ReactElement {
  const dictionary = useDictionary();
  if (!dictionary) return <>{text}</>;
  const pieces = splitPieces(text);
  const wordClass =
    tone === "dark"
      ? "rounded-sm underline decoration-dotted decoration-white/35 underline-offset-[3px] transition-colors hover:bg-white/10 hover:decoration-lime"
      : "rounded-sm underline decoration-dotted decoration-ink/25 underline-offset-[3px] transition-colors hover:bg-accent-soft/70 hover:decoration-accent";
  return (
    <>
      {pieces.map(({ part, start }) => {
        if (!part || !isEnglishWord(part)) return part;
        return (
          <button
            key={`${start}-${part}`}
            type="button"
            data-word={part.toLowerCase()}
            onClick={() => dictionary.openWord(part, sentenceAt(text, start))}
            className={`inline cursor-pointer font-[inherit] ${wordClass}`}
          >
            {part}
          </button>
        );
      })}
    </>
  );
}
