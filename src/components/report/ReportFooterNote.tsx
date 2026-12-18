import type { ReactElement } from "react";
import { Info } from "lucide-react";

/** Props for the method note under the answers. */
export interface ReportFooterNoteProps {
  message: string;
}

/**
 * Shows how this report was produced.
 */
export function ReportFooterNote({
  message,
}: ReportFooterNoteProps): ReactElement {
  return (
    <p className="mt-10 flex items-start gap-2 text-xs leading-relaxed text-muted/80">
      <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  );
}
