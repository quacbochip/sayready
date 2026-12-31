"use client";

import type { ReactElement } from "react";
import {
  AudioLines,
  BookOpen,
  ChevronDown,
  Info,
  Lightbulb,
  ListChecks,
  MessagesSquare,
} from "lucide-react";

import { criterionViHint } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { formatBand } from "@/lib/report-utils";
import type { CriterionKey, CriterionResult } from "@/lib/types";

const CRITERION_ICONS = {
  fluency: MessagesSquare,
  vocabulary: BookOpen,
  grammar: ListChecks,
  pronunciation: AudioLines,
} satisfies Record<CriterionKey, typeof MessagesSquare>;

export const CRITERION_NAMES: Record<CriterionKey, { en: string; vi: string }> = {
  fluency: { en: "fluency", vi: "độ trôi chảy" },
  vocabulary: { en: "vocabulary", vi: "từ vựng" },
  grammar: { en: "grammar", vi: "ngữ pháp" },
  pronunciation: { en: "pronunciation", vi: "phát âm" },
};

const CRITERION_STYLES: Record<CriterionKey, string> = {
  fluency: "bg-accent-soft text-accent",
  vocabulary: "bg-sage text-ink",
  grammar: "bg-lime text-ink",
  pronunciation: "bg-ink text-lime",
};

/** Props for the criterion-by-criterion breakdown section. */
export interface CriteriaBreakdownSectionProps {
  criteria: CriterionResult[];
  lowestAssessedKey?: CriterionKey;
}

/**
 * Shows each criterion score, summary, and coach tip.
 * Criterion names stay in English, with a short Vietnamese explanation.
 */
export function CriteriaBreakdownSection({
  criteria,
  lowestAssessedKey,
}: CriteriaBreakdownSectionProps): ReactElement {
  const { lang, t } = useI18n();
  const missing = criteria.filter((criterion) => criterion.band === null);
  const assessedCount = criteria.length - missing.length;
  const subtitle =
    missing.length > 0
      ? t("report.criteriaSubtitlePartial", {
          count: assessedCount,
          missing: missing
            .map((criterion) => CRITERION_NAMES[criterion.key][lang])
            .join(", "),
        })
      : t("report.criteriaSubtitle");
  return (
    <section className="mt-8 sm:mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("report.criteriaEyebrow")}
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          {t("report.criteriaTitle")}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {subtitle}
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:mt-7 md:grid-cols-2">
        {criteria.map((criterion) => {
          const Icon = CRITERION_ICONS[criterion.key];
          const tile = CRITERION_STYLES[criterion.key];
          const isFocus = criterion.key === lowestAssessedKey;
          const viHint = lang === "vi" ? criterionViHint(criterion.key) : "";
          return (
            <article
              key={criterion.key}
              className={`print-card flex h-full flex-col rounded-[1.85rem] bg-cream p-5 ring-1 sm:p-7 ${
                isFocus ? "ring-2 ring-accent/35" : "ring-line"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tile}`}
                  >
                    <Icon size={19} strokeWidth={2.1} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold leading-tight tracking-[-0.015em] text-ink">
                      {criterion.label}
                    </h3>
                    {viHint ? (
                      <p className="mt-0.5 text-xs text-muted">{viHint}</p>
                    ) : null}
                    {isFocus ? (
                      <span className="mt-1 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-accent">
                        {t("report.biggestOpportunity")}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {criterion.band === null ? (
                    <span className="inline-flex rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
                      {t("report.notAssessed")}
                    </span>
                  ) : (
                    <p className="font-display text-[2.3rem] font-semibold leading-none tracking-[-0.03em] text-ink">
                      {formatBand(criterion.band)}
                      <span className="font-sans text-xs font-medium text-muted">
                        {" "}
                        / 9
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                {criterion.summary}
              </p>

              {criterion.key === "pronunciation" ? (
                <p className="mt-3 flex items-start gap-2 rounded-2xl bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-muted ring-1 ring-line">
                  <Info size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span>
                    {criterion.band === null
                      ? t("report.pronunciationSkipped")
                      : t("report.pronunciationMethod")}
                  </span>
                </p>
              ) : null}

              <details className="group mt-auto pt-4 sm:pt-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl bg-paper p-4 text-sm font-semibold text-ink ring-1 ring-line">
                  <span className="inline-flex items-center gap-2">
                    <Lightbulb
                      size={16}
                      className="shrink-0 text-accent"
                      aria-hidden
                    />
                    {t("report.coachTip")}
                  </span>
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-muted transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">
                  {criterion.tip}
                </p>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
