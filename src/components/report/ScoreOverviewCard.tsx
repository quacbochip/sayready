import type { ReactElement } from "react";

import { levelLabelForBand } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import type { TestMode } from "@/lib/questions";
import { formatBand, formatTime } from "@/lib/report-utils";
import type { Report } from "@/lib/types";

import { CRITERION_NAMES } from "./CriteriaBreakdownSection";

/** Props for the overall band overview card. */
export interface ScoreOverviewCardProps {
  report: Report;
  mode: TestMode;
  /** True when every answer was typed, so the score is a written estimate. */
  untimed?: boolean;
}

/**
 * Shows the overall band, CEFR level, scale, and speaking stats.
 */
export function ScoreOverviewCard({
  report,
  mode,
  untimed = false,
}: ScoreOverviewCardProps): ReactElement {
  const { lang, t } = useI18n();
  const count = report.questions?.length ?? (mode === "quick" ? 3 : 7);
  const missing = report.criteria.filter((criterion) => criterion.band === null);
  const assessedCount = report.criteria.length - missing.length;
  return (
    <div className="print-card relative overflow-hidden rounded-[2.25rem] bg-ink p-6 text-paper sm:p-8">
      <div
        aria-hidden
        className="bg-grain pointer-events-none absolute inset-0 opacity-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-lime/10 blur-2xl"
      />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-paper/55">
            {t("report.overallLabel")}
          </p>
          <span className="rounded-full bg-lime px-3 py-1 text-[11px] font-bold text-ink">
            {t("hero.cefr")} {report.cefr}
          </span>
        </div>

        <div className="mt-5 flex items-end gap-3">
          <span className="font-display text-[5.4rem] font-medium leading-[0.78] tracking-[-0.05em] sm:text-[7.4rem]">
            {formatBand(report.overall)}
          </span>
          <span className="pb-2 text-sm text-paper/70">/ 9.0</span>
        </div>
        <p className="mt-4 text-lg font-semibold text-lime">
          {levelLabelForBand(report.overall, lang)}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-paper/60">
          {t("report.estimatedFrom", {
            count,
            mode:
              mode === "quick" ? t("report.sample") : t("report.mock"),
          })}
        </p>
        {untimed ? (
          <p className="mt-2 text-xs font-semibold leading-relaxed text-lime">
            {t("report.writtenEstimateShort")}
          </p>
        ) : null}
        {missing.length > 0 ? (
          <p className="mt-2 text-xs leading-relaxed text-paper/55">
            {t("report.bandMathPartial", {
              count: assessedCount,
              missing: missing
                .map((criterion) => CRITERION_NAMES[criterion.key][lang])
                .join(", "),
            })}
          </p>
        ) : null}
        <p className="mt-2 text-xs leading-relaxed text-paper/55">
          {t("report.cefrRule")}
        </p>

        <div className="mt-auto pt-6 sm:pt-8">
          <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.12em] text-paper/70">
            <span>Band 0</span>
            <span>Band 9</span>
          </div>
          <div className="relative mt-2 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent via-lime to-sage"
              style={{
                width: `${Math.max(4, Math.min(100, (report.overall / 9) * 100))}%`,
              }}
            />
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper"
              style={{
                left: `${Math.max(3, Math.min(97, (report.overall / 9) * 100))}%`,
              }}
            />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/70">
                {t("report.words")}
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {report.stats.totalWords}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/70">
                {t("report.speakingTime")}
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {report.stats.speakingTimeSec > 0
                  ? formatTime(report.stats.speakingTimeSec)
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/70">
                {t("report.pace")}
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {report.stats.wpm ? t("report.wpm", { wpm: report.stats.wpm }) : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
