import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PART_META } from "@/lib/questions";

import { FORMAT_CHIPS, PART_TIMINGS } from "./home-content";

/** Overview of the three test parts and their timings. */
export function TestFormatSection(): ReactElement {
  return (
    <section
      id="format"
      className="scroll-mt-24 border-y border-line bg-cream py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-accent" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              The test format
            </p>
          </div>
          <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
            Three parts.
            <br />
            One confident you.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
            The flow follows the IELTS Speaking test: a short interview, a
            prepared long turn, then a deeper discussion. You can stop any
            answer early, or let the timer stop it for you.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {FORMAT_CHIPS.map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-xs font-medium text-ink/75 ring-1 ring-line"
                >
                  <Icon size={14} className="text-accent" aria-hidden />
                  {item.label}
                </span>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/test"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              Take the full mock
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <span className="text-sm text-muted">
              Or choose quick practice on the next screen.
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {([1, 2, 3] as const).map((part) => {
            const meta = PART_META[part];
            const isLongTurn = part === 2;
            const timing = PART_TIMINGS[part];
            return (
              <article
                key={part}
                className={`rounded-[1.65rem] p-5 ring-1 sm:p-6 ${
                  isLongTurn
                    ? "bg-ink text-paper shadow-[0_24px_50px_-30px_rgba(20,38,31,0.65)] ring-ink"
                    : "bg-paper text-ink ring-line"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`font-display text-[1.7rem] font-semibold leading-none ${
                      isLongTurn ? "text-lime" : "text-accent"
                    }`}
                  >
                    0{part}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold leading-tight tracking-[-0.015em] sm:text-[1.4rem]">
                        {meta.label}{" "}
                        <span
                          className={`font-sans text-[13px] font-medium ${
                            isLongTurn ? "text-paper/60" : "text-muted"
                          }`}
                        >
                          · {meta.title}
                        </span>
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          isLongTurn
                            ? "bg-white/10 text-lime"
                            : "bg-sage/70 text-ink/75"
                        }`}
                      >
                        {timing}
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isLongTurn ? "text-paper/70" : "text-muted"
                      }`}
                    >
                      {meta.blurb}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
          <p className="pl-1 text-xs leading-relaxed text-muted/85">
            Full mock timings shown. Quick practice asks one question from each
            part.
          </p>
        </div>
      </div>
    </section>
  );
}
