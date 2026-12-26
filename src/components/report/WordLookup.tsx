"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { Search } from "lucide-react";

import { isEnglishWord } from "@/lib/dictionary/word-at";
import { useI18n } from "@/lib/i18n/provider";

import { useDictionary } from "./DictionaryProvider";

/** Keyboard-friendly word search for the report dictionary. */
export function WordLookup(): ReactElement | null {
  const { t } = useI18n();
  const dictionary = useDictionary();
  const [word, setWord] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  if (!dictionary) return null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = word.trim().replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, "");
    if (!clean || !isEnglishWord(clean)) {
      setHint(t("dictionary.lookupEmpty"));
      return;
    }
    setHint(null);
    setWord("");
    dictionary.openWord(clean);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label={t("dictionary.lookupLabel")}
      className="no-print mt-4 flex flex-wrap items-center gap-2"
    >
      <label
        htmlFor="report-word-lookup"
        className="text-xs font-semibold text-ink/75"
      >
        {t("dictionary.lookupLabel")}
      </label>
      <input
        id="report-word-lookup"
        value={word}
        onChange={(event) => {
          setWord(event.target.value);
          setHint(null);
        }}
        placeholder={t("dictionary.lookupPlaceholder")}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={hint ? "report-word-lookup-hint" : undefined}
        className="w-48 rounded-full border-0 bg-paper px-4 py-2 text-sm text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-sage/60"
      >
        <Search size={14} aria-hidden />
        {t("dictionary.lookupButton")}
      </button>
      {hint ? (
        <p
          id="report-word-lookup-hint"
          role="status"
          className="w-full text-xs text-muted"
        >
          {hint}
        </p>
      ) : null}
    </form>
  );
}
