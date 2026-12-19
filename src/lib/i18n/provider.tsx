"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  detectBrowserLang,
  LANG_COOKIE_NAME,
  LANG_STORAGE_KEY,
  translate,
  type Lang,
} from "./index";

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

const listeners = new Set<() => void>();
let memoryLang: Lang | null = null;

function subscribeLang(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Reads the saved choice first, then the browser language. */
function readClientLang(): Lang {
  if (memoryLang) return memoryLang;
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === "vi" || stored === "en") return stored;
  } catch {
    // Private mode or blocked storage.
  }
  return detectBrowserLang();
}

function persistLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Private mode or blocked storage: the choice still works for this page.
  }
  document.cookie = `${LANG_COOKIE_NAME}=${lang}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = lang;
}

/** Holds the chosen language and keeps it across pages without remounting the test. */
export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  // The server snapshot uses the cookie / Accept-Language result so hydration matches.
  const lang = useSyncExternalStore<Lang>(
    subscribeLang,
    readClientLang,
    () => initialLang,
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    memoryLang = next;
    persistLang(next);
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Returns the current language, the switcher, and the translator. */
export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (value) return value;
  // Safe fallback for an isolated client render (e.g. a component test).
  return {
    lang: "en",
    setLang: () => {},
    t: (key, vars) => translate("en", key, vars),
  };
}
