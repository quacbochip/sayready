import type { ReactElement } from "react";

import { useI18n } from "@/lib/i18n/provider";
import type { Report } from "@/lib/types";

/** Props for the report title header. */
export interface ReportHeaderProps {
  source: Report["source"];
  modeLabel: string;
  dateLabel: string;
  /** True when every answer was typed, so the test was untimed practice. */
  untimed?: boolean;
}

/**
 * Shows the report title, estimate type, test mode, and date.
 */
export function ReportHeader({
  source,
  modeLabel,
  dateLabel,
  untimed = false,
}: ReportHeaderProps): ReactElement {
  const { t } = useI18n();
  return (
    <header className="print-card mt-6 sm:mt-7">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70">
          {t("report.headerBadge")}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
            source === "ai"
              ? "bg-lime/80 text-ink"
              : "bg-accent-soft text-accent"
          }`}
        >
          {source === "ai" ? t("report.aiReview") : t("report.practiceEstimate")}
        </span>
        {untimed ? (
          <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70 ring-1 ring-line">
            {t("report.writtenEstimate")}
          </span>
        ) : null}
        <span className="text-xs text-muted">
          {modeLabel}
          {dateLabel ? ` · ${dateLabel}` : ""}
        </span>
      </div>
      <h1 className="mt-3 font-display text-[2.1rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:mt-4 sm:text-6xl">
        {t("report.title")}
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        {t("report.subtitle")}
      </p>
    </header>
  );
}
