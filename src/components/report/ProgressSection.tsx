"use client";

import type { ReactElement } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { formatDateLang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import {
  findPreviousProgress,
  useProgressHistory,
} from "@/lib/progress-store";
import { CRITERIA, formatBand } from "@/lib/report-utils";
import type { CriterionKey, Report } from "@/lib/types";

interface ProgressRow {
  key: string;
  label: string;
  from: number;
  to: number;
}

function roundDelta(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Props for the score comparison section. */
export interface ProgressSectionProps {
  report: Report;
}

/**
 * Compares this report with the previous test stored in this browser.
 * Shows nothing when there is no earlier test to compare with.
 */
export function ProgressSection({
  report,
}: ProgressSectionProps): ReactElement | null {
  const { lang, t } = useI18n();
  const history = useProgressHistory();
  const previous = findPreviousProgress(history, report.id);
  if (!previous) return null;

  const rows: ProgressRow[] = [];
  rows.push({
    key: "overall",
    label: t("report.progressOverall"),
    from: previous.overall,
    to: report.overall,
  });
  for (const criterion of CRITERIA) {
    const current = report.criteria.find(
      (item) => item.key === criterion.key,
    );
    const before = previous.criteria[criterion.key as CriterionKey];
    if (
      !current ||
      current.band === null ||
      before === null ||
      before === undefined
    ) {
      continue;
    }
    rows.push({
      key: criterion.key,
      label: criterion.shortLabel,
      from: before,
      to: current.band,
    });
  }

  const previousMode =
    previous.mode === "quick" ? t("report.modeQuick") : t("report.modeFull");
  const previousTitle = previous.testTitle || previousMode;
  const previousDate = formatDateLang(previous.createdAt, lang);

  return (
    <section className="mt-8" data-progress-section>
      <div className="rounded-[1.85rem] bg-cream p-5 ring-1 ring-line sm:p-7">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-accent" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            {t("report.progressEyebrow")}
          </p>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-2xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-3xl">
            {t("report.progressTitle")}
          </h2>
          <p className="text-xs text-muted sm:text-right">
            {t("report.progressPrevious", {
              title: previousTitle,
              date: previousDate,
            })}
          </p>
        </div>

        <ul className="mt-4 divide-y divide-line">
          {rows.map((row) => {
            const delta = roundDelta(row.to - row.from);
            const direction =
              delta > 0 ? "up" : delta < 0 ? "down" : "flat";
            const chipClass =
              direction === "up"
                ? "bg-lime text-ink"
                : direction === "down"
                  ? "bg-accent-soft text-accent"
                  : "bg-paper text-muted ring-1 ring-line";
            const DeltaIcon =
              direction === "up"
                ? ArrowUpRight
                : direction === "down"
                  ? ArrowDownRight
                  : Minus;
            const deltaLabel =
              direction === "up"
                ? `+${delta.toFixed(1)}`
                : direction === "down"
                  ? `−${Math.abs(delta).toFixed(1)}`
                  : t("report.progressNoChange");
            return (
              <li
                key={row.key}
                className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    {row.label}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    <span className="font-medium text-ink/80">
                      {formatBand(row.from)} → {formatBand(row.to)}
                    </span>{" "}
                    {t("report.progressSince")}
                  </p>
                </div>
                <span
                  data-progress-chip={row.key}
                  className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${chipClass}`}
                >
                  <DeltaIcon size={13} aria-hidden />
                  {deltaLabel}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          {t("report.progressSubtitle")}
        </p>
      </div>
    </section>
  );
}
