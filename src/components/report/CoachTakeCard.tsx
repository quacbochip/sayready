import type { ReactElement } from "react";
import { Sparkles } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import { formatBand } from "@/lib/report-utils";
import type { CriterionKey, Report } from "@/lib/types";

import { ClickableText } from "./ClickableText";

/** Props for the coach's summary card. */
export interface CoachTakeCardProps {
  report: Report;
  lowestAssessedKey?: CriterionKey;
}

/**
 * Shows the headline, summary, and compact criterion bars.
 */
export function CoachTakeCard({
  report,
  lowestAssessedKey,
}: CoachTakeCardProps): ReactElement {
  const { t } = useI18n();
  return (
    <div className="print-card flex flex-col rounded-[2.25rem] bg-cream p-7 ring-1 ring-line sm:p-8">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-accent">
        <Sparkles size={14} aria-hidden />
        {t("report.coachTake")}
      </div>
      <h2 className="mt-3 max-w-xl font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.35rem]">
        {report.headline}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
        <ClickableText text={report.summary} />
      </p>

      <div className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
        {report.criteria.map((criterion) => {
          const isFocus = criterion.key === lowestAssessedKey;
          return (
            <div key={criterion.key}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-ink/70">{criterion.label}</span>
                <span
                  className={`font-semibold tabular-nums ${
                    criterion.band === null
                      ? "text-xs font-medium text-muted"
                      : ""
                  }`}
                >
                  {criterion.band === null
                    ? t("report.notAssessed")
                    : formatBand(criterion.band)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${
                    isFocus ? "bg-accent" : "bg-ink"
                  }`}
                  style={{
                    width: `${
                      criterion.band === null
                        ? 0
                        : (criterion.band / 9) * 100
                    }%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
