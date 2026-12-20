"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { Lang } from "@/lib/i18n";

/** Compact VI/EN switch. It never unmounts the test flow. */
export function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const options: Lang[] = ["vi", "en"];
  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={`inline-flex items-center rounded-full p-0.5 text-[11px] font-bold ring-1 ${
        dark
          ? "bg-white/10 ring-white/15"
          : "bg-cream ring-line"
      }`}
    >
      {options.map((option) => {
        const active = lang === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => setLang(option)}
            aria-pressed={active}
            className={`rounded-full px-2 py-1.5 transition-colors sm:px-3 ${
              active
                ? "bg-ink text-paper"
                : dark
                  ? "text-paper/70 hover:text-paper"
                  : "text-muted hover:text-ink"
            }`}
          >
            {t(`lang.${option}`)}
          </button>
        );
      })}
    </div>
  );
}
