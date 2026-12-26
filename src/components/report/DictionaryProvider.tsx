"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { Bookmark, Info, Volume2, X } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import {
  fetchAudioUrl,
  finalSoundFor,
  lookupWord,
  speakWord,
  type DictionaryEntry,
} from "@/lib/dictionary";
import {
  removeSavedWord,
  saveWordEntry,
  useSavedWords,
} from "@/lib/dictionary/saved";
import { useI18n } from "@/lib/i18n/provider";

interface DictionaryContextValue {
  openWord: (word: string, sentence?: string) => void;
}

const DictionaryContext = createContext<DictionaryContextValue | null>(null);

/** Returns the word popup opener, or null outside the report. */
export function useDictionary(): DictionaryContextValue | null {
  return useContext(DictionaryContext);
}

interface PopupState {
  query: string;
  sentence?: string;
  entry: DictionaryEntry | null;
  loading: boolean;
}

/** Provides the word popup for the report. It is not used during a test. */
export function DictionaryProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const { lang, t } = useI18n();
  const [popup, setPopup] = useState<PopupState | null>(null);
  const requestRef = useRef(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const savedWords = useSavedWords();
  const isOpen = popup !== null;

  // Move keyboard focus into the popup, and back to the opener on close.
  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.focus();
  }, [isOpen]);

  const close = useCallback(() => {
    requestRef.current += 1;
    setPopup(null);
    window.requestAnimationFrame(() => {
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    });
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Speech cancel is best-effort only.
      }
    }
  }, []);

  const openWord = useCallback((raw: string, sentence?: string) => {
    const query = raw.trim();
    if (!query) return;
    const id = requestRef.current + 1;
    requestRef.current = id;
    captureEvent("word_clicked", {
      word: query.toLowerCase(),
      source: "report",
    });
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement ? active : null;
    setPopup({ query, sentence, entry: null, loading: true });

    void lookupWord(query)
      .then((entry) => {
        if (requestRef.current !== id) return;
        setPopup({ query, sentence, entry, loading: false });
        if (entry.audioUrl || entry.source === "none") return;
        void fetchAudioUrl(entry.word || query).then((audioUrl) => {
          if (!audioUrl || requestRef.current !== id) return;
          setPopup((current) =>
            current && current.entry
              ? {
                  ...current,
                  entry: { ...current.entry, audioUrl },
                }
              : current,
          );
        });
      })
      .catch(() => {
        if (requestRef.current !== id) return;
        setPopup({
          query,
          sentence,
          loading: false,
          entry: {
            word: query.toLowerCase(),
            ipa: null,
            pos: null,
            senses: [],
            english: [],
            audioUrl: null,
            source: "none",
          },
        });
      });
  }, []);

  useEffect(() => {
    if (!popup) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const items = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === root)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup, close]);

  const entry = popup?.entry ?? null;
  const rawFinalSound = entry ? finalSoundFor(entry) : null;
  const finalSound =
    rawFinalSound && lang === "vi"
      ? rawFinalSound.replace(/ or /g, " hoặc ")
      : rawFinalSound;
  const hasEnglishOnly =
    entry !== null && entry.source === "english" && entry.english.length > 0;
  const notFound =
    popup !== null &&
    !popup.loading &&
    entry !== null &&
    entry.senses.length === 0 &&
    entry.english.length === 0;
  const canSave = popup !== null && !popup.loading && entry !== null && !notFound;
  const currentWord = entry?.word.trim().toLowerCase() ?? "";
  const isSaved =
    currentWord !== "" &&
    savedWords.some((item) => item.word === currentWord);

  const toggleSave = () => {
    if (!popup || !entry) return;
    const word = (entry.word || popup.query).trim().toLowerCase();
    if (!word) return;
    if (isSaved) {
      removeSavedWord(word);
      captureEvent("word_saved", {
        word,
        action: "remove",
        source: "report",
      });
    } else {
      saveWordEntry(entry, popup.sentence);
      captureEvent("word_saved", {
        word,
        action: "save",
        source: "report",
      });
    }
  };

  return (
    <DictionaryContext.Provider value={{ openWord }}>
      {children}
      {popup ? (
        <div className="no-print fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
          <button
            type="button"
            tabIndex={-1}
            aria-label={t("dictionary.close")}
            onClick={close}
            className="absolute inset-0 cursor-default bg-ink/35 backdrop-blur-[2px]"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dictionary-word-title"
            tabIndex={-1}
            className="relative max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-[1.75rem] bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl ring-1 ring-line focus:outline-none sm:rounded-[1.75rem] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3
                  id="dictionary-word-title"
                  className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em] text-ink"
                >
                  {entry?.word || popup.query.toLowerCase()}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {entry?.ipa ? (
                    <span className="font-medium text-ink/75">{entry.ipa}</span>
                  ) : null}
                  {entry?.pos ? (
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                      {entry.pos}
                    </span>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={t("dictionary.close")}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-ink/70 ring-1 ring-line transition-colors hover:text-ink"
              >
                <X size={16} aria-hidden />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speakWord(entry?.word || popup.query, entry?.audioUrl)
                }
                className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                <Volume2 size={15} aria-hidden />
                {t("dictionary.listen")}
              </button>
              {canSave ? (
                <button
                  type="button"
                  onClick={toggleSave}
                  aria-pressed={isSaved}
                  data-save-word
                  className={
                    isSaved
                      ? "inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-sm font-semibold text-accent ring-1 ring-accent/25 transition-colors"
                      : "inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper"
                  }
                >
                  <Bookmark
                    size={15}
                    fill={isSaved ? "currentColor" : "none"}
                    aria-hidden
                  />
                  {isSaved ? t("dictionary.saved") : t("dictionary.save")}
                </button>
              ) : null}
              {finalSound ? (
                <span className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
                  {t("dictionary.finalSound", { sound: finalSound })}
                </span>
              ) : null}
            </div>

            <div className="mt-4 border-t border-line pt-4" aria-live="polite">
              {popup.loading ? (
                <p className="text-sm text-muted">
                  {t("dictionary.loading")}
                </p>
              ) : notFound ? (
                <p className="text-sm leading-relaxed text-muted">
                  {t("dictionary.notFound")}
                </p>
              ) : entry && entry.senses.length > 0 ? (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    {t("dictionary.meaning")}
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-[15px] leading-relaxed text-ink/85">
                    {entry.senses.map((sense) => (
                      <li key={sense}>{sense}</li>
                    ))}
                  </ul>
                </div>
              ) : hasEnglishOnly && entry ? (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    {t("dictionary.meaning")}
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-[15px] leading-relaxed text-ink/85">
                    {entry.english.map((sense) => (
                      <li key={sense}>{sense}</li>
                    ))}
                  </ul>
                  <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
                    <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
                    {t("dictionary.englishOnly")}
                  </p>
                </div>
              ) : null}
            </div>

            {popup.sentence ? (
              <div className="mt-4 rounded-2xl bg-cream p-3.5 ring-1 ring-line">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  {t("dictionary.example")}
                </p>
                <p className="mt-1 text-sm italic leading-relaxed text-ink/75">
                  &ldquo;{popup.sentence}&rdquo;
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </DictionaryContext.Provider>
  );
}
