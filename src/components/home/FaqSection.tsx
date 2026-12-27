"use client";

import type { ReactElement } from "react";

import { FAQ_ITEMS } from "@/lib/faq";
import { useI18n } from "@/lib/i18n/provider";

/** Short answers about cost, timing, typing mode and voice privacy. */
export function FaqSection(): ReactElement {
  const { t } = useI18n();
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="border-t border-line py-20 sm:py-24"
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

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {FAQ_ITEMS.map((item) => (
            <article
              key={item.id}
              className="rounded-[1.75rem] bg-cream p-6 ring-1 ring-line"
            >
              <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
                {t(item.questionKey)}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {t(item.answerKey)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
