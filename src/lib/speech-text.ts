/**
 * Text that a voice reads aloud, with English-friendly spellings for names
 * that an English voice says wrong. On-screen text stays unchanged.
 */
const SPEECH_FIXES: ReadonlyArray<readonly [RegExp, string]> = [
  // An English voice says "min" like the word "minute". "Ming" is closer
  // to the Vietnamese "Minh".
  [/\bHo Chi Minh\b/g, "Ho Chee Ming"],
  // "Noy" and "Dah" keep the vowel sounds close to Vietnamese.
  [/\bHa Noi\b/g, "Hah Noy"],
  [/\bDa Nang\b/g, "Dah Nang"],
];

/** Returns the text to speak for display text. */
export function speechText(text: string): string {
  let spoken = text;
  for (const [pattern, replacement] of SPEECH_FIXES) {
    spoken = spoken.replace(pattern, replacement);
  }
  return spoken;
}
