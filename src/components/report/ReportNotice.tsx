import type { ReactElement } from "react";
import { Info } from "lucide-react";

/** Props for the estimate notice banner. */
export interface ReportNoticeProps {
  message: string;
}

/**
 * Shows how to read the practice estimate.
 */
export function ReportNotice({ message }: ReportNoticeProps): ReactElement {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-2xl bg-sage/50 p-4 text-sm leading-relaxed text-ink/75 ring-1 ring-ink/5">
      <Info size={17} className="mt-0.5 shrink-0 text-ink/60" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
