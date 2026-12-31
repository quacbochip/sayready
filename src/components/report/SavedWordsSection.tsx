"use client";

import type { ReactElement } from "react";
import { Trash2, Volume2 } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { speakWord } from "@/lib/dictionary";
import {
  removeSavedWord,
  useSavedWords,
  type SavedWord,
} from "@/lib/dictionary/saved";
import { useI18n } from "@/lib/i18n/provider";

function SavedWordCard({ item }: { item: SavedWord }): ReactElement {
  const { t } = useI18n();
  const senses = item.senses.length > 0 ? item.senses : item.english;
  const handleRemove = () => {
    removeSavedWord(item.word);
    captureEvent("word_saved", {
      word: item.word,
      action: "remove",
      source: "report",
    });
  };
  return (
    <article
      data-saved-word={item.word}
      className="flex min-w-0 flex-col rounded-[1.5rem] bg-cream p-4 ring-1 ring-line sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-xl font-semibold leading-tight tracking-[-0.01em] text-ink">
            {item.word}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            {item.ipa ? (
              <span className="font-medium text-ink/75">{item.ipa}</span>
            ) : null}
            {item.pos ? (
              <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                {item.pos}
              </span>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          aria-label={`${t("dictionary.remove")} ${item.word}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-muted ring-1 ring-line transition-colors hover:text-ink"
        >
          <Trash2 size={14} aria-hidden />
        </button>
      </div>

      {senses.length > 0 ? (
        <ul className="mt-2.5 space-y-1 text-[15px] leading-relaxed text-ink/85">
          {senses.map((sense) => (
            <li key={sense}>{sense}</li>
          ))}
        </ul>
      ) : null}

      {item.sentence ? (
        <p className="mt-2.5 rounded-xl bg-paper px-3 py-2 text-sm italic leading-relaxed text-ink/70 ring-1 ring-line">
          &ldquo;{item.sentence}&rdquo;
        </p>
      ) : null}

      <div className="mt-3">
        <button
          type="button"
          onClick={() => speakWord(item.word, item.audioUrl)}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          <Volume2 size={13} aria-hidden />
          {t("dictionary.listen")}
        </button>
      </div>
    </article>
  );
}

/**
 * Lists words the learner saved from the report popup.
 * Words stay in this browser only. Nothing is shown when the list is empty.
 */
export function SavedWordsSection(): ReactElement | null {
  const { t } = useI18n();
  const words = useSavedWords();
  if (words.length === 0) return null;
  return (
    <section className="no-print mt-8 sm:mt-12" data-saved-words-section>
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("dictionary.savedEyebrow")}
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          {t("dictionary.savedTitle")}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {t("dictionary.savedSubtitle", { count: String(words.length) })}
        </p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {words.map((item) => (
          <SavedWordCard key={item.word} item={item} />
        ))}
      </div>
    </section>
  );
}
