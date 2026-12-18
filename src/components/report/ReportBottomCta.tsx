import type { ReactElement } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

/**
 * Shows the closing call to action under the report.
 */
export function ReportBottomCta(): ReactElement {
  return (
    <section className="no-print mt-10 overflow-hidden rounded-[2rem] bg-cream p-7 ring-1 ring-line sm:p-9">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            Keep going
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink">
            Ready for round two?
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Try the same test again after one practice drill. Compare your
            scores and see what moved.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="/test"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            <RotateCcw size={15} aria-hidden />
            Retake this mock
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
