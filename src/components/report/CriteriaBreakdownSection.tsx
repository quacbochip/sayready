import type { ReactElement } from "react";
import {
  AudioLines,
  BookOpen,
  Lightbulb,
  ListChecks,
  MessagesSquare,
} from "lucide-react";

import { formatBand } from "@/lib/report-utils";
import type { CriterionKey, CriterionResult } from "@/lib/types";

const CRITERION_ICONS = {
  fluency: MessagesSquare,
  vocabulary: BookOpen,
  grammar: ListChecks,
  pronunciation: AudioLines,
} satisfies Record<CriterionKey, typeof MessagesSquare>;

const CRITERION_STYLES: Record<CriterionKey, string> = {
  fluency: "bg-accent-soft text-accent",
  vocabulary: "bg-sage text-ink",
  grammar: "bg-lime text-ink",
  pronunciation: "bg-ink text-lime",
};

/** Props for the criterion-by-criterion breakdown section. */
export interface CriteriaBreakdownSectionProps {
  criteria: CriterionResult[];
  lowestAssessedKey?: CriterionKey;
}

/**
 * Shows each criterion score, summary, and coach tip.
 */
export function CriteriaBreakdownSection({
  criteria,
  lowestAssessedKey,
}: CriteriaBreakdownSectionProps): ReactElement {
  return (
    <section className="mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          Score breakdown
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          Where your band comes from.
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          Each criterion counts for 25%. Start with your lowest score for the
          fastest gain.
        </p>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {criteria.map((criterion) => {
          const Icon = CRITERION_ICONS[criterion.key];
          const tile = CRITERION_STYLES[criterion.key];
          const isFocus = criterion.key === lowestAssessedKey;
          return (
            <article
              key={criterion.key}
              className={`print-card flex h-full flex-col rounded-[1.85rem] bg-cream p-6 ring-1 sm:p-7 ${
                isFocus ? "ring-2 ring-accent/35" : "ring-line"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tile}`}
                  >
                    <Icon size={19} strokeWidth={2.1} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold leading-tight tracking-[-0.015em] text-ink">
                      {criterion.label}
                    </h3>
                    {isFocus ? (
                      <span className="mt-1 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-accent">
                        Biggest opportunity
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {criterion.band === null ? (
                    <span className="inline-flex rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
                      Not assessed
                    </span>
                  ) : (
                    <p className="font-display text-[2.3rem] font-semibold leading-none tracking-[-0.03em] text-ink">
                      {formatBand(criterion.band)}
                      <span className="font-sans text-xs font-medium text-muted">
                        {" "}
                        / 9
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                {criterion.summary}
              </p>

              <div className="mt-auto pt-5">
                <div className="flex items-start gap-2.5 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-line">
                  <Lightbulb
                    size={16}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden
                  />
                  <p>
                    <span className="font-semibold text-ink">
                      Coach tip:
                    </span>{" "}
                    {criterion.tip}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
