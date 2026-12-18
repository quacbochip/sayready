import { FILLER_PATTERN } from "./constants";

/**
 * Counts filler words and phrases in a transcript.
 *
 * @param text - Transcript text.
 * @returns Number of filler occurrences.
 */
export function countFillers(text: string): number {
  return text.match(FILLER_PATTERN)?.length ?? 0;
}

/**
 * Normalizes text for token and phrase matching.
 *
 * @param text - Raw transcript text.
 * @returns Lowercase text with normalized apostrophes and spacing.
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Counts all matches for a list of regular expressions.
 *
 * @param text - Text to search.
 * @param patterns - Patterns to count.
 * @returns Total number of matches.
 */
export function countPatterns(text: string, patterns: readonly RegExp[]): number {
  return patterns.reduce(
    (total, pattern) => total + (text.match(pattern)?.length ?? 0),
    0,
  );
}

/**
 * Uppercases the first character of a non-empty string.
 *
 * @param text - Text to update.
 * @returns Text with the first character in uppercase.
 */
export function titleCase(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
