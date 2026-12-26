"use client";

import type { ReactElement, ReactNode } from "react";

import { HomeFooter } from "@/components/home/HomeFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatDateLang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";

/** Props for a simple legal or information page. */
export interface LegalPageProps {
  eyebrowKey: string;
  titleKey: string;
  introKey: string;
  summaryKey?: string;
  summaryVars?: Record<string, string | number>;
  /** ISO date (YYYY-MM-DD) of the last update. */
  updated?: string;
  children: ReactNode;
}

/** Page layout with the site header, readable text column, and footer. */
export function LegalPage({
  eyebrowKey,
  titleKey,
  introKey,
  summaryKey,
  summaryVars,
  updated,
  children,
}: LegalPageProps): ReactElement {
  const { lang, t } = useI18n();
  const updatedLabel = updated ? formatDateLang(updated, lang) : "";
  const showSummary = lang === "vi" && Boolean(summaryKey);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="animate-fade-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              {t(eyebrowKey)}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
              {t(titleKey)}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t(introKey)}
            </p>
            {updatedLabel ? (
              <p className="mt-2 text-xs text-muted">
                {t("legal.updated", { date: updatedLabel })}
              </p>
            ) : null}
          </div>

          {showSummary && summaryKey ? (
            <section className="mt-8 rounded-[1.5rem] bg-cream p-5 ring-1 ring-line sm:p-6">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                {t("legal.viSummaryTitle")}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">
                {t(summaryKey, summaryVars)}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {t("legal.viSummaryNote")}
              </p>
            </section>
          ) : null}

          <article className="mt-9 space-y-8 text-[15px] leading-relaxed text-ink/80 [&_a]:font-semibold [&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_li]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
            {children}
          </article>
        </div>
      </main>
      <HomeFooter />
    </>
  );
}
