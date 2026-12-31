"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lightbulb, TrendingUp } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";
import { cefrForBand } from "@/lib/report-utils";

import { SAMPLE_SKILLS } from "./home-content";

/** Overall band shown in the sample report card. */
const SAMPLE_OVERALL_BAND = 7;

/** Hero section with the main call to action and a sample report visual. */
export function HomeHero(): ReactElement {
  const { t } = useI18n();
  return (
    <section className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-sage/50 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-40 h-[28rem] w-[28rem] rounded-full bg-accent-soft/70 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-6 sm:gap-14 sm:px-8 sm:pb-16 sm:pt-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-cream px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/75 ring-1 ring-line">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {t("hero.badge")}
            </span>
            <span className="rounded-full bg-lime px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
              {t("hero.free")}
            </span>
          </div>

          <h1 className="mt-5 font-display text-[2.35rem] sm:mt-6 font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-[3.5rem] lg:text-[4.2rem]">
            <span className="block">{t("hero.title1")}</span>{" "}
            <span className="block">{t("hero.title2")}</span>{" "}
            <span className="relative mt-1 inline-block italic text-accent">
              {t("hero.title3")}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[1.06rem] leading-relaxed text-muted sm:mt-7 sm:text-lg">
            {t("hero.subtitle")}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/test"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-paper shadow-[0_14px_30px_-14px_rgba(20,38,31,0.7)] transition-all hover:-translate-y-0.5 hover:bg-ink-2"
            >
              {t("hero.primaryCta")}
              <ArrowRight
                size={17}
                strokeWidth={2.3}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <Link
              href="/test?mode=quick"
              className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-cream hover:text-ink"
            >
              {t("hero.secondaryCta")}
            </Link>
            <Link
              href="/guides"
              onClick={() =>
                captureEvent("guide_link_clicked", { place: "home_hero" })
              }
              className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-cream hover:text-ink"
            >
              {t("hero.guideCta")}
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] leading-snug text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              {t("hero.commit1")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              {t("hero.commit2")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              {t("hero.commit3")}
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] animate-fade-up [animation-delay:120ms] lg:mx-0 lg:justify-self-end">
          <div
            aria-hidden
            className="bg-dots-ink absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-50"
          />
          <div
            aria-hidden
            className="absolute -left-6 bottom-14 h-28 w-28 rounded-full bg-lime/80 blur-[1px]"
          />

          <div className="relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper shadow-[0_36px_80px_-30px_rgba(20,38,31,0.65)] sm:p-8">
            <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-25" />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-14 h-64 w-64 rounded-full border border-white/10"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-lime">
                  {t("hero.sampleReport")}
                </span>
                <span className="text-xs text-paper/70">{t("hero.sampleSet")}</span>
              </div>

              <div className="mt-7 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/70">
                    {t("hero.overallBand")}
                  </p>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="font-display text-[5.6rem] font-medium leading-[0.78] tracking-[-0.045em]">
                      {SAMPLE_OVERALL_BAND.toFixed(1)}
                    </span>
                    <span className="pb-1.5 text-sm text-paper/70">/ 9.0</span>
                  </div>
                </div>
                <div className="mb-1 rounded-2xl bg-lime px-3.5 py-2 text-right text-ink">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink/80">
                    {t("hero.cefr")}
                  </p>
                  <p className="font-display text-2xl font-semibold leading-none">
                    {cefrForBand(SAMPLE_OVERALL_BAND)}
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-4">
                {SAMPLE_SKILLS.map((skill, index) => {
                  const labelKey =
                    index === 0
                      ? "hero.criterion.fluency"
                      : index === 1
                        ? "hero.criterion.vocabulary"
                        : index === 2
                          ? "hero.criterion.grammar"
                          : "hero.criterion.pronunciation";
                  return (
                    <div key={labelKey}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-paper/75">{t(labelKey)}</span>
                        <span className="font-semibold tabular-nums">{skill.score}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${index === 1 ? "bg-accent" : "bg-lime"}`}
                          style={{ width: skill.width }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                <div className="flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent text-white">
                    <Lightbulb size={15} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-lime">
                      {t("hero.nextStep")}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-paper/85">
                      {t("hero.nextStepText")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 right-3 hidden rotate-[2deg] items-center gap-2.5 rounded-2xl bg-cream p-3 pr-4 shadow-[0_18px_40px_-18px_rgba(20,38,31,0.45)] ring-1 ring-line sm:flex">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sage text-ink">
              <TrendingUp size={16} aria-hidden />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                {t("hero.coachTips")}
              </p>
              <p className="text-xs font-semibold text-ink">{t("hero.nextActions")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
