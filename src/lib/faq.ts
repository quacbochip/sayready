import { translate, type Lang } from "@/lib/i18n";

/** Home page FAQ. The same keys feed the visible section and the FAQ schema. */
export const FAQ_ITEMS = [
  { id: "what", questionKey: "faq.what.q", answerKey: "faq.what.a" },
  { id: "free", questionKey: "faq.free.q", answerKey: "faq.free.a" },
  { id: "duration", questionKey: "faq.duration.q", answerKey: "faq.duration.a" },
  { id: "typing", questionKey: "faq.typing.q", answerKey: "faq.typing.a" },
  { id: "official", questionKey: "faq.official.q", answerKey: "faq.official.a" },
  { id: "audio", questionKey: "faq.audio.q", answerKey: "faq.audio.a" },
] as const;

export interface FaqRow {
  id: string;
  question: string;
  answer: string;
}

/** Translated FAQ rows for the given language. */
export function faqRows(lang: Lang): FaqRow[] {
  return FAQ_ITEMS.map((item) => ({
    id: item.id,
    question: translate(lang, item.questionKey),
    answer: translate(lang, item.answerKey),
  }));
}
