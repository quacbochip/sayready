import type { Lang } from "../i18n";
import type {
  AnswerRecord,
  InlineHighlight,
  PronunciationNote,
} from "../types";
import type { GrammarError } from "./types";

export interface VocabUpgrade {
  said: string;
  better: string;
  gloss: string;
}

/** Band 6.0-level swaps for common band 5.0 phrases. Gloss is always Vietnamese. */
export const VOCAB_UPGRADES: VocabUpgrade[] = [
  { said: "very good", better: "really useful", gloss: "thật sự hữu ích" },
  { said: "very bad", better: "quite poor", gloss: "khá kém" },
  { said: "very big", better: "quite large", gloss: "khá lớn" },
  { said: "very happy", better: "really pleased", gloss: "rất vui" },
  {
    said: "very interesting",
    better: "really fascinating",
    gloss: "rất thú vị",
  },
  { said: "very important", better: "really essential", gloss: "rất cần thiết" },
  { said: "very difficult", better: "quite challenging", gloss: "khá khó" },
  { said: "very easy", better: "quite simple", gloss: "khá dễ" },
  { said: "very tired", better: "really worn out", gloss: "rất mệt" },
  { said: "a lot of", better: "plenty of", gloss: "nhiều" },
  { said: "lots of", better: "plenty of", gloss: "nhiều" },
  { said: "in my opinion", better: "personally", gloss: "theo tôi" },
  { said: "make me happy", better: "cheer me up", gloss: "làm tôi vui" },
  { said: "good at", better: "skilled at", gloss: "giỏi về" },
];

const MAX_HIGHLIGHTS = 3;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Turns a grammar check fix label into a clean replacement phrase.
 * Returns null when the fix is an explanation, not a phrase to say.
 */
export function cleanGrammarFix(fix: string): string | null {
  const example = fix.match(/e\.g\.,\s*'([^']+)'/i);
  if (example) return example[1];
  if (/^use\s/i.test(fix)) return null;
  let text = fix.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (text.includes(" or ")) {
    const parts = text
      .split(" or ")
      .map((part) => part.replace(/^['"]+|['"]+$/g, "").trim());
    text = parts[parts.length - 1] ?? "";
  }
  text = text.replace(/^['"]+|['"]+$/g, "");
  text = text.split(" / ")[0]?.trim() ?? "";
  if (!text || text.includes("...")) return null;
  return text;
}

interface Candidate {
  start: number;
  end: number;
  highlight: InlineHighlight;
}

/**
 * Builds up to three inline sentence fixes: grammar first, then simple
 * vocabulary upgrades that suit a band 5.0-6.5 learner.
 */
export function buildInlineHighlights(
  transcript: string,
  errors: GrammarError[],
  band: number,
): InlineHighlight[] {
  const lower = transcript.toLowerCase();
  const candidates: Candidate[] = [];

  for (const error of errors) {
    const better = cleanGrammarFix(error.fix);
    if (!better) continue;
    const start = lower.indexOf(error.said.toLowerCase());
    if (start === -1) continue;
    const end = start + error.said.length;
    candidates.push({
      start,
      end,
      highlight: {
        said: transcript.slice(start, end),
        better,
        kind: "grammar",
      },
    });
  }

  if (band < 7) {
    for (const item of VOCAB_UPGRADES) {
      const re = new RegExp(
        `\\b${escapeRegExp(item.said)}\\b`,
        "i",
      );
      const match = re.exec(transcript);
      if (!match) continue;
      const start = match.index;
      const end = start + match[0].length;
      candidates.push({
        start,
        end,
        highlight: {
          said: match[0],
          better: item.better,
          gloss: item.gloss,
          kind: "vocab",
        },
      });
    }
  }

  candidates.sort((a, b) => a.start - b.start);
  const chosen: Candidate[] = [];
  for (const candidate of candidates) {
    if (chosen.length >= MAX_HIGHLIGHTS) break;
    const overlap = chosen.some(
      (other) =>
        candidate.start < other.end && candidate.end > other.start,
    );
    if (!overlap) chosen.push(candidate);
  }
  return chosen.map((candidate) => candidate.highlight);
}

interface FinalSoundPick {
  word: string;
  sound: string;
  score: number;
}

function pickFinalSoundWord(transcript: string): FinalSoundPick | null {
  const tokens = transcript.toLowerCase().match(/[a-z']+/g) ?? [];
  let best: FinalSoundPick | null = null;
  for (const token of tokens) {
    if (token.length < 4) continue;
    let pick: FinalSoundPick | null = null;
    if (/ed$/.test(token)) {
      pick = { word: token, sound: "/t/ or /d/", score: 4 };
    } else if (/s$/.test(token) && !/ss$/.test(token) && !/us$/.test(token)) {
      pick = { word: token, sound: "/s/ or /z/", score: 3 };
    } else if (/t$/.test(token)) {
      pick = { word: token, sound: "/t/", score: 2 };
    } else if (/d$/.test(token)) {
      pick = { word: token, sound: "/d/", score: 2 };
    }
    if (pick && (!best || pick.score > best.score)) best = pick;
  }
  return best;
}

/**
 * Builds an honest, transcript-based pronunciation focus for spoken answers.
 * Returns null for typed answers and very short clips.
 */
export function buildPronunciationNote(
  answer: AnswerRecord,
  lang: Lang = "en",
): PronunciationNote | null {
  if (answer.source !== "voice" || answer.durationSec < 3) return null;
  const pick = pickFinalSoundWord(answer.transcript);
  if (!pick) return null;
  const vi = lang === "vi";
  const sound = vi ? pick.sound.replace(/ or /g, " hoặc ") : pick.sound;
  const unclear =
    typeof answer.confidence === "number" &&
    answer.confidence > 0 &&
    answer.confidence < 0.85;
  const base = vi
    ? `Ước lượng từ bản ghi: hãy đọc rõ âm cuối ${sound} trong từ "${pick.word}".`
    : `Estimated from the transcript: say the final ${sound} clearly in "${pick.word}".`;
  const extra = unclear
    ? vi
      ? " Bộ nhận dạng giọng nói không chắc ở vài từ, nên có thể bạn đã bỏ âm cuối."
      : " Speech recognition was unsure about some words, so final sounds may have been dropped."
    : "";
  return {
    word: pick.word,
    sound: pick.sound,
    note: base + extra,
    estimated: true,
  };
}

/** Builds one short drill from the pronunciation focus, if there is one. */
export function buildInlineDrill(
  pronunciation: PronunciationNote | undefined,
  lang: Lang = "en",
): string | undefined {
  if (!pronunciation) return undefined;
  if (lang === "vi") {
    const sound = pronunciation.sound.replace(/ or /g, " hoặc ");
    return `Đọc câu của bạn 3 lần. Nhấn rõ âm cuối ${sound} trong từ "${pronunciation.word}".`;
  }
  return `Say your sentence 3 times. Stress the final ${pronunciation.sound} in "${pronunciation.word}".`;
}
