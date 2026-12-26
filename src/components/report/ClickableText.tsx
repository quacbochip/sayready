"use client";

import type { MouseEvent, ReactElement } from "react";

import { isEnglishWord, wordAtOffset } from "@/lib/dictionary/word-at";

import { useDictionary } from "./DictionaryProvider";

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

interface CaretDocument {
  caretPositionFromPoint?: (
    x: number,
    y: number,
  ) => { offsetNode: Node; offset: number } | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
}

/** Returns the text offset under a screen point, or null when outside root. */
function offsetAtPoint(
  root: HTMLElement,
  x: number,
  y: number,
): number | null {
  if (typeof document === "undefined") return null;
  const doc = document as unknown as CaretDocument;
  let node: Node | null = null;
  let offset = 0;
  if (typeof doc.caretPositionFromPoint === "function") {
    const position = doc.caretPositionFromPoint(x, y);
    if (position) {
      node = position.offsetNode;
      offset = position.offset;
    }
  } else if (typeof doc.caretRangeFromPoint === "function") {
    const range = doc.caretRangeFromPoint(x, y);
    if (range) {
      node = range.startContainer;
      offset = range.startOffset;
    }
  }
  if (!node || !root.contains(node)) return null;
  const before = document.createRange();
  before.selectNodeContents(root);
  before.setEnd(node, offset);
  return before.toString().length;
}

/** Props for report text where a tap on one word opens the word popup. */
export interface ClickableTextProps {
  text: string;
}

/**
 * Renders report text as plain text. Only the word a reader taps is looked
 * up, so the page does not create a button for every word.
 */
export function ClickableText({ text }: ClickableTextProps): ReactElement {
  const dictionary = useDictionary();
  if (!dictionary) return <>{text}</>;

  const handleClick = (event: MouseEvent<HTMLSpanElement>) => {
    // A drag that selects text should not open the word popup.
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    const offset = offsetAtPoint(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (offset === null) return;
    const hit = wordAtOffset(text, offset);
    if (!hit || !isEnglishWord(hit.word)) return;
    dictionary.openWord(hit.word, sentenceAt(text, hit.start));
  };

  return (
    <span
      onClick={handleClick}
      className="cursor-pointer underline decoration-dotted decoration-ink/20 underline-offset-[3px]"
    >
      {text}
    </span>
  );
}
