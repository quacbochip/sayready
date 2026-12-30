"use client";

import { useEffect, useState, type ReactElement } from "react";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";
import { recordSessionVisit } from "@/lib/stats-client";

interface SiteCounts {
  completedTests: number | null;
}

function toCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function formatCount(value: number, lang: "vi" | "en"): string {
  return new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-GB").format(value);
}

/** Short row of test facts shown under the hero. */
export function StatsStrip(): ReactElement {
  const { lang, t } = useI18n();
  const [counts, setCounts] = useState<SiteCounts>({
    completedTests: null,
  });

  useEffect(() => {
    let active = true;
    captureEvent("landing_viewed", { page: "home" });
    (async () => {
      try {
        await recordSessionVisit();
        const response = await fetch("/api/stats", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as {
          completedTests?: unknown;
        };
        if (!active) return;
        setCounts({
          completedTests: toCount(data.completedTests),
        });
      } catch {
        // The count row stays hidden when the number cannot be loaded.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const completed = counts.completedTests;
  // A missing count must never show as a dash: hide the row until it loads.
  const stats = [
    { value: "3", label: t("stats.parts") },
    { value: "7", label: t("stats.questions") },
    { value: "4", label: t("stats.criteria") },
    ...(completed === null
      ? []
      : [
          {
            value: formatCount(completed, lang),
            label:
              completed === 1
                ? t("stats.completedOne")
                : t("stats.completed"),
          },
        ]),
  ];
  return (
    <section aria-label={t("stats.label")} className="border-y border-line bg-cream/65">
      <div
        className={`mx-auto grid max-w-6xl grid-cols-2 gap-y-7 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:gap-y-0 lg:divide-x lg:divide-line ${
          completed === null ? "" : "lg:grid-cols-4"
        }`}
      >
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
