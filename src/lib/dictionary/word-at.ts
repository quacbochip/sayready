/** Finds the English word under a caret or tap point in report text. */

/** Common Vietnamese words that have no diacritics, so they are not tapped. */
const NON_ENGLISH = new Set(
  "ban la co the cho va mot nhung cua trong voi hay khong duoc nay khi thi ma da se dang rat hon nhu de tu den ra vao len xuong cung chi con anh em toi minh ho do o a".split(
    " ",
  ),
);

function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z'-]/.test(ch);
}

/** True when a token is worth a dictionary lookup. */
export function isEnglishWord(token: string): boolean {
  if (token.length < 2 || token.length > 24) return false;
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(token)) return false;
  if (!/[aeiouyAEIOUY]/.test(token)) return false;
  if (NON_ENGLISH.has(token.toLowerCase())) return false;
  return true;
}

export interface WordHit {
  word: string;
  /** Start index of the word in the source text. */
  start: number;
  /** End index of the word in the source text. */
  end: number;
}

/** Returns the word around a text offset, or null when there is none. */
export function wordAtOffset(text: string, offset: number): WordHit | null {
  if (!text) return null;
  let index = Math.max(0, Math.min(offset, text.length - 1));
  // A caret at the end of a word sits on the space after it.
  if (!isWordChar(text[index]) && index > 0 && isWordChar(text[index - 1])) {
    index -= 1;
  }
  if (!isWordChar(text[index])) return null;
  let start = index;
  while (start > 0 && isWordChar(text[start - 1])) start -= 1;
  let end = index + 1;
  while (end < text.length && isWordChar(text[end])) end += 1;
  while (start < end && /['-]/.test(text[start])) start += 1;
  while (end > start && /['-]/.test(text[end - 1])) end -= 1;
  const word = text.slice(start, end);
  if (!word) return null;
  return { word, start, end };
}
