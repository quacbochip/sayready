import type { ReactElement } from "react";
import { NotebookPen } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import type { Tip } from "@/lib/types";

import { ClickableText } from "./ClickableText";

/** Props for the practice plan section. */
export interface PracticePlanSectionProps {
  tips: Tip[];
}

/**
 * Shows the three practice moves with their drills.
 */
export function PracticePlanSection({
  tips,
}: PracticePlanSectionProps): ReactElement {
  const { t } = useI18n();
  return (
    <section className="mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("report.practiceEyebrow")}
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          {t("report.practiceTitle")}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {t("report.practiceSubtitle")}
        </p>
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-3">
        {tips.map((tip, index) => (
          <article
            key={tip.title}
            className="print-card relative flex h-full flex-col overflow-hidden rounded-[1.85rem] bg-ink p-6 text-paper sm:p-7"
          >
            <div
              aria-hidden
              className="bg-grain pointer-events-none absolute inset-0 opacity-20"
            />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-medium leading-none text-lime">
                  0{index + 1}
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/55">
                  {t("report.nextMove")}
                </span>
              </div>
              <h3 className="mt-5 font-display text-[1.65rem] font-semibold leading-[1.12] tracking-[-0.02em]">
                {tip.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-paper/70">
                <ClickableText text={tip.detail} tone="dark" />
              </p>
              <div className="mt-auto pt-6">
                <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                    <NotebookPen size={13} aria-hidden />
                    {t("report.drill")}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-paper/80">
                    <ClickableText text={tip.drill} tone="dark" />
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
