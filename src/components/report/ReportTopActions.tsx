import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, RotateCcw } from "lucide-react";

/** Props for the top action row of the report. */
export interface ReportTopActionsProps {
  onPrint: () => void;
}

/**
 * Shows links back home, print/download, and retake actions.
 */
export function ReportTopActions({
  onPrint,
}: ReportTopActionsProps): ReactElement {
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={15} aria-hidden />
        Back to home
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
        >
          <Printer size={15} aria-hidden />
          Download report
        </button>
        <Link
          href="/test"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          <RotateCcw size={14} aria-hidden />
          Retake test
        </Link>
      </div>
    </div>
  );
}
