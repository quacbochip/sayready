"use client";

import type { ReactElement } from "react";
import { ChevronDown } from "lucide-react";

import { FAQ_ITEMS } from "@/lib/faq";
import { useI18n } from "@/lib/i18n/provider";

/** Short answers about cost, timing, typing mode and voice privacy. */
export function FaqSection(): ReactElement {
  const { t } = useI18n();
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="border-t border-line py-12 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-accent" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            {t("faq.eyebrow")}
          </p>
        </div>
        <h2
          id="faq-title"
          className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl"
        >
          {t("faq.title")}
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          {t("faq.subtitle")}
        </p>

        <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-5">
          {FAQ_ITEMS.map((item, index) => (
            <details
              key={item.id}
              open={index === 0}
              className="group rounded-[1.5rem] bg-cream ring-1 ring-line open:ring-ink/15 sm:rounded-[1.75rem]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[1.5rem] p-5 sm:rounded-[1.75rem] sm:p-6">
                <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-xl">
                  {t(item.questionKey)}
                </h3>
                <ChevronDown
                  size={18}
                  className="shrink-0 text-muted transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6 sm:pb-6">
                {t(item.answerKey)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
