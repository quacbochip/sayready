import type { ReactElement } from "react";
import { Check } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

import { ClickableText } from "./ClickableText";

/** Props for the strengths section. */
export interface StrengthsSectionProps {
  strengths: string[];
}

/**
 * Lists what worked well in the test.
 */
export function StrengthsSection({
  strengths,
}: StrengthsSectionProps): ReactElement {
  const { t } = useI18n();
  return (
    <section className="print-card mt-10 rounded-[2rem] bg-cream p-6 ring-1 ring-line sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-accent">
            {t("report.strengthsEyebrow")}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            {t("report.strengthsTitle")}
          </h2>
        </div>
        <p className="text-sm text-muted">{t("report.strengthsSubtitle")}</p>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {strengths.map((strength) => (
          <li
            key={strength}
            className="flex items-start gap-3 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-line"
          >
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-ink">
              <Check size={12} strokeWidth={3} aria-hidden />
            </span>
            <span>
              <ClickableText text={strength} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
