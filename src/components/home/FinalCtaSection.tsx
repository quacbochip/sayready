"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Mic } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

import { WAVE_BARS } from "./home-content";

/** Closing call to action with a sample Part 1 question card. */
export function FinalCtaSection(): ReactElement {
  const { t } = useI18n();
  return (
    <section className="pb-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-ink px-6 py-10 text-paper sm:rounded-[2.75rem] sm:px-12 sm:py-14 lg:px-16">
          <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-lime/15 blur-2xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-accent/20 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime">
                {t("cta.eyebrow")}
              </p>
              <h2 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] sm:text-5xl">
                {t("cta.title")}
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-paper/70 sm:text-base">
                {t("cta.subtitle")}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/test"
                  className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-lime px-6 py-3.5 text-[15px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:bg-[#e4f0a4]"
                >
                  {t("cta.button")}
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <span className="text-sm text-paper/55">
                  {t("setup.modeFullShort")}: {t("setup.modeFullMinutes").toLowerCase()} ·{" "}
                  {t("setup.modeQuickShort")}: {t("setup.modeQuickMinutes").toLowerCase()}
                </span>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div
                aria-hidden
                className="absolute inset-0 translate-x-4 translate-y-4 rotate-[6deg] rounded-[1.75rem] bg-white/[0.07] ring-1 ring-white/10"
              />
              <div className="relative rotate-[2deg] rounded-[1.75rem] bg-cream p-6 text-ink shadow-2xl">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-sage px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/70">
                    {t("cta.card.part")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted">
                    <Clock size={13} aria-hidden />
                    {t("cta.card.seconds")}
                  </span>
                </div>
                <p className="mt-6 text-xs font-medium text-muted">{t("cta.card.examiner")}</p>
                <p className="mt-2 font-display text-[1.7rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
                  {t("cta.card.question")}
                </p>
                <div aria-hidden className="mt-6 flex h-9 items-center gap-[3px]">
                  {WAVE_BARS.map((height, index) => (
                    <span
                      key={index}
                      className="w-1 rounded-full bg-accent/70"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white">
                      <Mic size={14} aria-hidden />
                    </span>
                    {t("cta.card.tap")}
                  </span>
                  <ArrowUpRight size={17} className="text-muted" aria-hidden />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
