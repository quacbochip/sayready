import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lightbulb, TrendingUp } from "lucide-react";

import { SAMPLE_SKILLS } from "./home-content";

/** Hero section with the main call to action and a sample report visual. */
export function HomeHero(): ReactElement {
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

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-cream px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/75 ring-1 ring-line">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            IELTS-style speaking mock
          </div>

          <h1 className="mt-6 font-display text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-[4rem] lg:text-[5rem]">
            <span className="block">Speak up.</span>
            <span className="block">Get the score.</span>
            <span className="relative mt-1 inline-block italic text-accent">
              Know what to fix.
              <svg
                aria-hidden
                viewBox="0 0 320 14"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-accent/45 sm:-bottom-3 sm:h-3.5"
              >
                <path
                  d="M3 9.5C62 3.5 150 12 317 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-[1.06rem] leading-relaxed text-muted sm:text-lg">
            A realistic IELTS-style speaking test in three parts. Answer by
            voice, get an estimated band on all four criteria, and leave with
            clear tips for your next attempt.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/test"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-paper shadow-[0_14px_30px_-14px_rgba(20,38,31,0.7)] transition-all hover:-translate-y-0.5 hover:bg-ink-2"
            >
              Start a mock test
              <ArrowRight
                size={17}
                strokeWidth={2.3}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-cream hover:text-ink"
            >
              See how it works
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              No account needed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              Works on your microphone
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} className="text-accent" aria-hidden />
              Type instead if you prefer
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
            <div
              aria-hidden
              className="bg-grain pointer-events-none absolute inset-0 opacity-25"
            />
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
                  Sample report
                </span>
                <span className="text-xs text-paper/50">Set A · Full mock</span>
              </div>

              <div className="mt-7 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/50">
                    Estimated overall band
                  </p>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="font-display text-[5.6rem] font-medium leading-[0.78] tracking-[-0.045em]">
                      7.0
                    </span>
                    <span className="pb-1.5 text-sm text-paper/50">/ 9.0</span>
                  </div>
                </div>
                <div className="mb-1 rounded-2xl bg-lime px-3.5 py-2 text-right text-ink">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink/60">
                    CEFR
                  </p>
                  <p className="font-display text-2xl font-semibold leading-none">
                    C1
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-4">
                {SAMPLE_SKILLS.map((skill, index) => (
                  <div key={skill.label}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-paper/75">{skill.label}</span>
                      <span className="font-semibold tabular-nums">
                        {skill.score}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          index === 1 ? "bg-accent" : "bg-lime"
                        }`}
                        style={{ width: skill.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                <div className="flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent text-white">
                    <Lightbulb size={15} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-lime">
                      Your next step
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-paper/85">
                      Plan Part 2 as four 25-second blocks: what, why, how, and
                      how you felt.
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
                Coach tips
              </p>
              <p className="text-xs font-semibold text-ink">3 next actions</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
