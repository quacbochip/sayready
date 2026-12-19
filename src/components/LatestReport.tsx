"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import { formatBand } from "@/lib/report-utils";
import { formatDateLang, levelLabelForBand } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import {
  getServerReportSnapshot,
  getStoredReportSnapshot,
  subscribeStoredReport,
} from "@/lib/report-store";

export function LatestReport() {
  const { t, lang } = useI18n();
  const stored = useSyncExternalStore(
    subscribeStoredReport,
    getStoredReportSnapshot,
    getServerReportSnapshot,
  );

  if (!stored) return null;
  const { report } = stored;
  const dateLabel = formatDateLang(report.createdAt, lang);
  const modeLabel = report.mode === "quick" ? t("last.quick") : t("last.full");

  return (
    <section aria-label={t("last.label")} className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
      <div className="animate-fade-up flex flex-col gap-4 rounded-[1.75rem] bg-cream p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink text-paper">
            <span className="font-display text-2xl font-semibold leading-none">
              {formatBand(report.overall)}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              {t("last.label")}
            </p>
            <p className="mt-1 font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
              {t("last.band", {
                band: formatBand(report.overall),
                level: levelLabelForBand(report.overall, lang),
              })}
            </p>
            <p className="mt-1 text-xs text-muted">
              {report.testTitle ? `${report.testTitle} · ${modeLabel}` : modeLabel}
              {dateLabel ? ` · ${dateLabel}` : ""}
              {" · "}
              {report.source === "ai" ? t("last.ai") : t("last.practice")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:shrink-0">
          <Link
            href="/report"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 sm:flex-none"
          >
            {t("last.viewReport")}
            <ArrowRight size={15} aria-hidden />
          </Link>
          <Link
            href="/test"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2.5 text-sm font-semibold text-ink/70 transition-colors hover:bg-paper hover:text-ink"
          >
            {t("last.retake")}
            <ChevronRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
