"use client";

import type { ReactElement } from "react";

import { useI18n } from "@/lib/i18n/provider";

/** Short row of test facts shown under the hero. */
export function StatsStrip(): ReactElement {
  const { t } = useI18n();
  const stats = [
    { value: "3", label: t("stats.parts") },
    { value: "7", label: t("stats.questions") },
    { value: "4", label: t("stats.criteria") },
    { value: "~8", label: t("stats.minutes") },
  ];
  return (
    <section aria-label={t("stats.label")} className="border-y border-line bg-cream/65">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-7 px-5 py-8 sm:px-8 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-line">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex items-baseline gap-3 md:px-6 ${
              index === 0 ? "md:pl-0" : ""
            } ${index === stats.length - 1 ? "md:pr-0" : ""}`}
          >
            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              {stat.value}
            </span>
            <span className="max-w-[10rem] text-xs leading-snug text-muted sm:text-sm">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
