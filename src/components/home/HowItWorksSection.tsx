"use client";

import type { ReactElement } from "react";
import { Lightbulb, Mic, Target } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

/** Three-step overview of how the speaking test works. */
export function HowItWorksSection(): ReactElement {
  const { t } = useI18n();
  const steps = [
    { number: "01", icon: Mic, title: t("how.step1.title"), body: t("how.step1.body"), tile: "bg-accent-soft text-accent" },
    { number: "02", icon: Target, title: t("how.step2.title"), body: t("how.step2.body"), tile: "bg-sage text-ink" },
    { number: "03", icon: Lightbulb, title: t("how.step3.title"), body: t("how.step3.body"), tile: "bg-lime text-ink" },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-24 py-12 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-accent" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            {t("how.eyebrow")}
          </p>
        </div>
        <div className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <h2 className="max-w-2xl font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
            {t("how.title")}
          </h2>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted">
            {t("how.subtitle")}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="group relative flex flex-col rounded-[1.75rem] bg-cream p-6 ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(20,38,31,0.4)] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${step.tile}`}>
                    <Icon size={19} strokeWidth={2.1} aria-hidden />
                  </span>
                  <span className="font-display text-2xl font-medium text-muted">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[1.55rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {step.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  {step.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
