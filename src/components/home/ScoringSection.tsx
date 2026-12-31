"use client";

import type { ReactElement } from "react";
import { AudioLines, BookOpen, Info, ListChecks, MessagesSquare, Target } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

/** Explanation of the four IELTS-style scoring criteria. */
export function ScoringSection(): ReactElement {
  const { t } = useI18n();
  const cards = [
    { icon: MessagesSquare, title: t("hero.criterion.fluency"), body: t("scoring.card1.body"), tile: "bg-accent-soft text-accent" },
    { icon: BookOpen, title: t("hero.criterion.vocabulary"), body: t("scoring.card2.body"), tile: "bg-sage text-ink" },
    { icon: ListChecks, title: t("hero.criterion.grammar"), body: t("scoring.card3.body"), tile: "bg-lime text-ink" },
    { icon: AudioLines, title: t("hero.criterion.pronunciation"), body: t("scoring.card4.body"), tile: "bg-ink text-lime" },
  ];
  return (
    <section id="scoring" className="scroll-mt-24 py-12 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-accent" />
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                {t("scoring.eyebrow")}
              </p>
            </div>
            <h2 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
              {t("scoring.title")}
            </h2>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink/70 ring-1 ring-line">
            <Target size={14} className="text-accent" aria-hidden />
            {t("scoring.bandPill")}
          </span>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="flex flex-col rounded-[1.75rem] bg-cream p-6 ring-1 ring-line">
                <div className="flex items-center justify-between">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${card.tile}`}>
                    <Icon size={18} strokeWidth={2.1} aria-hidden />
                  </span>
                  <span className="text-[11px] font-bold tracking-[0.14em] text-muted">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold leading-tight tracking-[-0.015em] text-ink">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{card.body}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sage/55 p-4 text-sm leading-relaxed text-ink/75 ring-1 ring-ink/5 sm:p-5">
          <Info size={18} className="mt-0.5 shrink-0 text-ink/60" aria-hidden />
          <p>
            <span className="font-semibold text-ink">{t("scoring.noteTitle")}</span>{" "}
            {t("scoring.noteBody")}
          </p>
        </div>
      </div>
    </section>
  );
}
