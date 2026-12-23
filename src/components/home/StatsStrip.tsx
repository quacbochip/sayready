"use client";

import { useEffect, useState, type ReactElement } from "react";

import { useI18n } from "@/lib/i18n/provider";
import { recordSessionVisit } from "@/lib/stats-client";

interface SiteCounts {
  completedTests: number | null;
  siteVisits: number | null;
}

function toCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function formatCount(value: number | null, lang: "vi" | "en"): string {
  if (value === null) return "—";
  return new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-GB").format(value);
}

/** Short row of test facts shown under the hero. */
export function StatsStrip(): ReactElement {
  const { lang, t } = useI18n();
  const [counts, setCounts] = useState<SiteCounts>({
    completedTests: null,
    siteVisits: null,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await recordSessionVisit();
        const response = await fetch("/api/stats", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as {
          completedTests?: unknown;
          siteVisits?: unknown;
        };
        if (!active) return;
        setCounts({
          completedTests: toCount(data.completedTests),
          siteVisits: toCount(data.siteVisits),
        });
      } catch {
        // Keep the placeholders when the counts cannot be loaded.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { value: "3", label: t("stats.parts") },
    { value: "7", label: t("stats.questions") },
    { value: "4", label: t("stats.criteria") },
    {
      value: formatCount(counts.completedTests, lang),
      label:
        counts.completedTests === 1
          ? t("stats.completedOne")
          : t("stats.completed"),
    },
    {
      value: formatCount(counts.siteVisits, lang),
      label: counts.siteVisits === 1 ? t("stats.visitsOne") : t("stats.visits"),
    },
  ];
  return (
    <section aria-label={t("stats.label")} className="border-y border-line bg-cream/65">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-7 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:grid-cols-5 lg:gap-y-0 lg:divide-x lg:divide-line">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-baseline gap-3 lg:px-6 lg:first:pl-0 lg:last:pr-0"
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
