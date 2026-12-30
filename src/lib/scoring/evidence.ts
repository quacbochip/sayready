import type { Lang } from "../i18n";
import type { Part } from "../questions";
import { countWords } from "../report-utils";
import type { AnswerRecord, CriterionKey } from "../types";
import {
  ADVANCED_PHRASES,
  DISCOURSE_PATTERNS,
  FILLER_PATTERN,
  VAGUE_PATTERN,
} from "./constants";
import { UPGRADE_BY_PART } from "./copy-data";
import {
  buildPronunciationNote,
  cleanGrammarFix,
  VOCAB_UPGRADES,
} from "./inline-feedback";
import type { AnswerMetrics } from "./types";

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** First sentence (or clause) of a transcript, kept short and exact. */
export function firstSentence(text: string, maxChars = 90): string | null {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^.*?[.!?](?:\s|$)/);
  let sentence = (match ? match[0] : cleaned).trim();
  if (sentence.length > maxChars) {
    const cut = sentence.slice(0, maxChars);
    const space = cut.lastIndexOf(" ");
    sentence = (space > 10 ? cut.slice(0, space) : cut).trim();
  }
  return sentence || null;
}

/** First filler word in one answer, with the number of fillers found. */
export function firstFiller(
  text: string,
): { word: string; count: number } | null {
  const re = new RegExp(FILLER_PATTERN.source, "gi");
  let first: string | null = null;
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (!first) first = match[0];
    count += 1;
  }
  return first ? { word: first, count } : null;
}

function aggregateFiller(
  answers: AnswerRecord[],
): { word: string; count: number } | null {
  let first: string | null = null;
  let count = 0;
  for (const answer of answers) {
    const found = firstFiller(answer.transcript);
    if (!found) continue;
    if (!first) first = found.word;
    count += found.count;
  }
  return first ? { word: first, count } : null;
}

/** First simple vocabulary swap that appears in the answer. */
export function findVocabUpgrade(
  text: string,
): { said: string; better: string; gloss: string } | null {
  for (const item of VOCAB_UPGRADES) {
    const re = new RegExp(`\\b${escapeRegExp(item.said)}\\b`, "i");
    const match = re.exec(text);
    if (match) {
      return { said: match[0], better: item.better, gloss: item.gloss };
    }
  }
  return null;
}

function sentenceWithReplacement(
  transcript: string,
  said: string,
  better: string,
): string | null {
  const sentences = transcript.match(/[^.!?]+[.!?]?/g) ?? [transcript];
  const sentence = sentences.find((item) =>
    item.toLowerCase().includes(said.toLowerCase()),
  );
  if (!sentence) return null;
  return sentence
    .replace(new RegExp(escapeRegExp(said), "i"), better)
    .replace(/\s+/g, " ")
    .trim();
}

function removeFillers(sentence: string): string {
  const cleaned = sentence
    .replace(new RegExp(FILLER_PATTERN.source, "gi"), " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : cleaned;
}

function pickQuote(
  answers: AnswerRecord[],
  maxChars = 70,
): { quote: string; answer: AnswerRecord; index: number } | null {
  let best: { quote: string; answer: AnswerRecord; index: number } | null =
    null;
  answers.forEach((answer, index) => {
    const sentence = firstSentence(answer.transcript, maxChars);
    if (!sentence) return;
    if (!best || answer.transcript.length > best.answer.transcript.length) {
      best = { quote: sentence, answer, index };
    }
  });
  return best;
}

function firstQuote(answers: AnswerRecord[], maxChars = 70): string | null {
  for (const answer of answers) {
    const sentence = firstSentence(answer.transcript, maxChars);
    if (sentence) return sentence;
  }
  return null;
}

function findGrammar(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
): {
  said: string;
  better: string;
  corrected: string;
  quote: string;
} | null {
  for (let index = 0; index < answers.length; index += 1) {
    const answer = answers[index];
    const errors = metrics[index]?.errors ?? [];
    for (const error of errors) {
      const better = cleanGrammarFix(error.fix);
      if (!better) continue;
      const quote = firstSentence(answer.transcript, 70) ?? error.said;
      const corrected =
        sentenceWithReplacement(answer.transcript, error.said, better) ??
        better;
      return { said: error.said, better, corrected, quote };
    }
  }
  return null;
}

function findAdvanced(
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
): { hit: string; quote: string } | null {
  for (let index = 0; index < answers.length; index += 1) {
    const hit = metrics[index]?.advancedHits?.[0];
    if (!hit) continue;
    const quote = firstSentence(answers[index].transcript, 70);
    if (!quote) continue;
    const pattern = hit
      .split(/[\s-]+/)
      .map((part) => escapeRegExp(part))
      .join("[\\s-]?");
    const match = new RegExp(pattern, "i").exec(answers[index].transcript);
    const raw = match?.[0] ?? hit;
    const phrase = ADVANCED_PHRASES.find(
      (item) => item.display.toLowerCase() === raw.toLowerCase(),
    );
    return { hit: phrase?.display ?? raw, quote };
  }
  return null;
}

function findVague(
  answers: AnswerRecord[],
): { word: string; quote: string } | null {
  for (const answer of answers) {
    const match = new RegExp(VAGUE_PATTERN.source, "i").exec(answer.transcript);
    if (!match) continue;
    const quote = firstSentence(answer.transcript, 70);
    if (quote) return { word: match[0], quote };
  }
  return null;
}

function findDiscourse(
  answers: AnswerRecord[],
): { word: string; quote: string } | null {
  for (const answer of answers) {
    for (const pattern of DISCOURSE_PATTERNS) {
      const match = new RegExp(pattern.source, pattern.flags).exec(
        answer.transcript,
      );
      if (!match) continue;
      const quote = firstSentence(answer.transcript, 70);
      if (quote) return { word: match[0], quote };
    }
  }
  return null;
}

/**
 * Builds criterion summary and tip text that quotes the candidate's real words
 * or real errors. Returns null when there is no transcript evidence.
 */
export function criterionEvidence(
  key: CriterionKey,
  band: number | null,
  answers: AnswerRecord[],
  metrics: AnswerMetrics[],
  lang: Lang = "en",
): { summary: string; tip: string } | null {
  const vi = lang === "vi";
  const usable = answers.filter((answer) => answer.transcript.trim());
  if (usable.length === 0) return null;
  const totalWords = answers.reduce(
    (total, answer) => total + countWords(answer.transcript),
    0,
  );
  const allTyped =
    answers.length > 0 &&
    answers.every((answer) => answer.source === "typed");
  const longest = pickQuote(answers);
  const quote = longest?.quote ?? firstQuote(answers);
  const filler = aggregateFiller(answers);

  if (key === "fluency") {
    if (allTyped) {
      if (!quote) return null;
      return vi
        ? {
            summary: `Bài gõ chữ: ${answers.length} câu, ${totalWords} từ. Fluency là ước lượng từ chữ viết, giới hạn 6.5.`,
            tip: `Trong "${quote}", nối ý bằng "For example" hoặc "because".`,
          }
        : {
            summary: `Typed answers: ${answers.length} answer${answers.length === 1 ? "" : "s"}, ${totalWords} words. Fluency is a typing-based estimate, capped at 6.5.`,
            tip: `In "${quote}", link ideas with "For example" or "because".`,
          };
    }
    if (filler) {
      return vi
        ? {
            summary: `Bạn nói "${filler.word}" ${filler.count} lần. Ý đã rõ, nhưng từ đệm làm chậm mạch nói.`,
            tip: `Ngừng một giây thay vì nói "${filler.word}".`,
          }
        : {
            summary: `You said "${filler.word}" ${filler.count} time${filler.count === 1 ? "" : "s"}. Ideas were clear, but fillers slowed the flow.`,
            tip: `Pause for one second instead of saying "${filler.word}".`,
          };
    }
    if (!quote || !longest) return null;
    if (band !== null && band <= 3.5) {
      return vi
        ? {
            summary: `Câu trả lời "${quote}" quá ngắn nên khó thấy mạch nói.`,
            tip: `Trong "${quote}", thêm lý do với "because" và một ví dụ.`,
          }
        : {
            summary: `Your answer "${quote}" was very short, so there was little flow to judge.`,
            tip: `In "${quote}", add a reason with "because" and one example.`,
          };
    }
    return vi
      ? {
          summary: `Câu trả lời "${quote}" giữ được mạch và nối được ý chính.`,
          tip: `Trong "${quote}", thêm một từ nối như "For example" trước chi tiết tiếp theo.`,
        }
      : {
          summary: `Your answer "${quote}" kept moving and linked the main idea.`,
          tip: `In "${quote}", add one signpost such as "For example" before your next detail.`,
        };
  }

  if (key === "vocabulary") {
    const upgrade = usable
      .map((answer) => findVocabUpgrade(answer.transcript))
      .find((item) => item !== null);
    if (upgrade) {
      return vi
        ? {
            summary: `Bạn nói "${upgrade.said}"; "${upgrade.better}" chính xác hơn.`,
            tip: `Thay "${upgrade.said}" bằng "${upgrade.better}" trong câu trả lời.`,
          }
        : {
            summary: `You said "${upgrade.said}"; "${upgrade.better}" is more precise.`,
            tip: `Replace "${upgrade.said}" with "${upgrade.better}" in your answer.`,
          };
    }
    const advanced = findAdvanced(answers, metrics);
    if (advanced) {
      return vi
        ? {
            summary: `Bạn dùng "${advanced.hit}" tự nhiên trong "${advanced.quote}".`,
            tip: `Giữ "${advanced.hit}" và thêm một từ chính xác về chủ đề.`,
          }
        : {
            summary: `You used "${advanced.hit}" naturally in "${advanced.quote}".`,
            tip: `Keep "${advanced.hit}" and add one exact topic word.`,
          };
    }
    const vague = findVague(answers);
    if (vague) {
      return vi
        ? {
            summary: `"${vague.quote}" dùng từ chung "${vague.word}".`,
            tip: `Trong "${vague.quote}", thay "${vague.word}" bằng một từ chính xác hơn.`,
          }
        : {
            summary: `"${vague.quote}" uses the general word "${vague.word}".`,
            tip: `In "${vague.quote}", swap "${vague.word}" for a more exact word.`,
          };
    }
    if (!quote) return null;
    return vi
      ? {
          summary: `Câu "${quote}" dùng từ đơn giản nhưng dễ hiểu.`,
          tip: `Thay một từ chung trong "${quote}" bằng từ chính xác về chủ đề.`,
        }
      : {
          summary: `Your answer "${quote}" used simple words clearly.`,
          tip: `Swap one general word in "${quote}" for an exact topic word.`,
        };
  }

  if (key === "grammar") {
    const grammar = findGrammar(answers, metrics);
    if (grammar) {
      return vi
        ? {
            summary: `"${grammar.said}" nên là "${grammar.better}".`,
            tip: `Đọc câu đã sửa: "${grammar.corrected}".`,
          }
        : {
            summary: `"${grammar.said}" should be "${grammar.better}".`,
            tip: `Say the corrected sentence: "${grammar.corrected}".`,
          };
    }
    const discourse = findDiscourse(answers);
    if (discourse) {
      return vi
        ? {
            summary: `Bạn nối ý bằng "${discourse.word}" trong "${discourse.quote}".`,
            tip: `Thêm một cách nối nữa trong "${discourse.quote}", như "although ...".`,
          }
        : {
            summary: `You linked ideas with "${discourse.word}" in "${discourse.quote}".`,
            tip: `Add one more link in "${discourse.quote}", such as "although ...".`,
          };
    }
    if (!quote) return null;
    return vi
      ? {
          summary: `Câu "${quote}" ngắn và rõ.`,
          tip: `Nối hai ý trong "${quote}" bằng "because" hoặc "which".`,
        }
      : {
          summary: `Your sentence "${quote}" was short and clear.`,
          tip: `Join two ideas in "${quote}" with "because" or "which".`,
        };
  }

  // Pronunciation: only evidence from spoken answers.
  if (band === null || allTyped) return null;
  for (let index = 0; index < answers.length; index += 1) {
    const answer = answers[index];
    if (answer.source !== "voice" || answer.durationSec < 3) continue;
    const note = buildPronunciationNote(answer, lang);
    if (!note) continue;
    const sound = vi ? note.sound.replace(/ or /g, " hoặc ") : note.sound;
    if (filler) {
      return vi
        ? {
            summary: `Ước lượng: hoàn tất âm cuối ${sound} trong "${note.word}". Bạn cũng nói "${filler.word}" ${filler.count} lần.`,
            tip: `Đọc "${note.word}" ba lần và dứt khoát âm cuối ${sound}.`,
          }
        : {
            summary: `Estimated: finish the final ${sound} in "${note.word}". You also said "${filler.word}" ${filler.count} time${filler.count === 1 ? "" : "s"}.`,
            tip: `Say "${note.word}" three times and stress the final ${sound}.`,
          };
    }
    return vi
      ? {
          summary: `Ước lượng: hoàn tất âm cuối ${sound} trong "${note.word}".`,
          tip: `Đọc "${note.word}" ba lần và dứt khoát âm cuối ${sound}.`,
        }
      : {
          summary: `Estimated: finish the final ${sound} in "${note.word}".`,
          tip: `Say "${note.word}" three times and stress the final ${sound}.`,
        };
  }
  const firstVoiceIndex = answers.findIndex(
    (answer) =>
      answer.source === "voice" &&
      answer.durationSec >= 5 &&
      (metrics[answers.indexOf(answer)]?.words ?? 0) > 0,
  );
  if (firstVoiceIndex >= 0) {
    const answer = answers[firstVoiceIndex];
    const words = countWords(answer.transcript);
    const wpm = Math.round((words / answer.durationSec) * 60);
    const spokenQuote = firstSentence(answer.transcript, 60);
    if (!spokenQuote) return null;
    return vi
      ? {
          summary: `Câu nói "${spokenQuote}" khoảng ${wpm} từ mỗi phút.`,
          tip: `Ngừng ở cuối "${spokenQuote}" thay vì nói từ đệm.`,
        }
      : {
          summary: `Your spoken answer "${spokenQuote}" was about ${wpm} words per minute.`,
          tip: `Pause at the end of "${spokenQuote}" instead of filling gaps.`,
        };
  }
  return null;
}

/**
 * Builds a Band +0.5 rewrite from the candidate's real answer: a corrected
 * sentence, a clearer sentence, or their own sentence with one upgrade frame.
 */
export function buildAnswerUpgrade(
  answer: AnswerRecord,
  metric: AnswerMetrics,
  part: Part,
): string {
  const transcript = answer.transcript;
  for (const error of metric.errors) {
    const better = cleanGrammarFix(error.fix);
    if (!better) continue;
    const fixed = sentenceWithReplacement(transcript, error.said, better);
    if (fixed) return fixed;
  }
  const vocab = findVocabUpgrade(transcript);
  if (vocab) {
    const fixed = sentenceWithReplacement(
      transcript,
      vocab.said,
      vocab.better,
    );
    if (fixed) return fixed;
  }
  const baseSentence = firstSentence(transcript, 110) ?? transcript.trim();
  const filler = firstFiller(baseSentence);
  if (filler) {
    const cleaned = removeFillers(baseSentence);
    if (cleaned && cleaned !== baseSentence && countWords(cleaned) >= 3) {
      return cleaned;
    }
  }
  const base = baseSentence.replace(/[.!?]+$/, "").trim();
  if (!base) return UPGRADE_BY_PART[part];
  if (part === 2) {
    return `${base}, and what made it difficult at first was ...`;
  }
  if (part === 3) {
    return `${base}, although ...`;
  }
  return `${base}, especially when ...`;
}
