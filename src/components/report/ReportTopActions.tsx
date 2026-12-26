"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, RotateCcw, Share2 } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";
import type { TestMode } from "@/lib/questions";

import { retakeHref } from "./report-helpers";

/** Props for the top action row of the report. */
export interface ReportTopActionsProps {
  mode: TestMode;
  testId?: string;
  onPrint: () => void;
  onShare: () => void;
  shareStatus: string | null;
}

/**
 * Shows links back home, print/download, share, and retake actions.
 */
export function ReportTopActions({
  mode,
  testId,
  onPrint,
  onShare,
  shareStatus,
}: ReportTopActionsProps): ReactElement {
  const { t } = useI18n();
  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden />
          {t("report.backHome")}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
          >
            <Share2 size={15} aria-hidden />
            {t("report.share")}
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
          >
            <Printer size={15} aria-hidden />
            {t("report.download")}
          </button>
          <Link
            href={retakeHref(mode, testId)}
            onClick={() =>
              captureEvent("report_retake_clicked", { mode, place: "top" })
            }
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            <RotateCcw size={14} aria-hidden />
            {t("report.retakeTop")}
          </Link>
        </div>
      </div>
      {shareStatus ? (
        <p className="text-right text-xs font-medium text-muted" role="status">
          {shareStatus}
        </p>
      ) : null}
    </div>
  );
}
