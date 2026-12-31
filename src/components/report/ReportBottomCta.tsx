"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";
import type { TestMode } from "@/lib/questions";

import { retakeHref } from "./report-helpers";

/**
 * Shows the closing call to action under the report.
 */
export function ReportBottomCta({
  mode,
  testId,
}: {
  mode: TestMode;
  testId?: string;
}): ReactElement {
  const { t } = useI18n();
  return (
    <section className="no-print mt-8 overflow-hidden rounded-[2rem] bg-cream p-5 ring-1 ring-line sm:mt-10 sm:p-9">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            {t("report.bottomEyebrow")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink">
            {t("report.bottomTitle")}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {t("report.bottomBody")}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href={retakeHref(mode, testId)}
            onClick={() =>
              captureEvent("report_retake_clicked", { mode, place: "bottom" })
            }
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            <RotateCcw size={15} aria-hidden />
            {t("report.bottomRetake")}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper"
          >
            {t("report.backHome")}
          </Link>
        </div>
      </div>
    </section>
  );
}
