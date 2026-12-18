import type { ReactElement } from "react";

import type { Report } from "@/lib/types";

/** Props for the report title header. */
export interface ReportHeaderProps {
  source: Report["source"];
  modeLabel: string;
  dateLabel: string;
}

/**
 * Shows the report title, estimate type, test mode, and date.
 */
export function ReportHeader({
  source,
  modeLabel,
  dateLabel,
}: ReportHeaderProps): ReactElement {
  return (
    <header className="print-card mt-7">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70">
          IELTS-style speaking mock
        </span>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
            source === "ai"
              ? "bg-lime/80 text-ink"
              : "bg-accent-soft text-accent"
          }`}
        >
          {source === "ai" ? "AI review" : "Practice estimate"}
        </span>
        <span className="text-xs text-muted">
          {modeLabel}
          {dateLabel ? ` · ${dateLabel}` : ""}
        </span>
      </div>
      <h1 className="mt-4 font-display text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl">
        Your speaking report.
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        A clear look at what worked, what to fix, and where to start.
      </p>
    </header>
  );
}
