"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Minus,
} from "lucide-react";

import {
  findPreviousProgress,
  useProgressHistory,
} from "@/lib/progress-store";
import { formatBand } from "@/lib/report-utils";
import { formatDateLang, levelLabelForBand } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import {
  getServerReportSnapshot,
  getStoredReportSnapshot,
  subscribeStoredReport,
} from "@/lib/report-store";

import { retakeHref } from "./report/report-helpers";

export function LatestReport() {
  const { t, lang } = useI18n();
  const stored = useSyncExternalStore(
    subscribeStoredReport,
    getStoredReportSnapshot,
    getServerReportSnapshot,
  );
  const history = useProgressHistory();

  if (!stored) return null;
  const { report } = stored;
  const dateLabel = formatDateLang(report.createdAt, lang);
  const modeLabel = report.mode === "quick" ? t("last.quick") : t("last.full");
  const previous = findPreviousProgress(history, report.id);
  const delta = previous
    ? Math.round((report.overall - previous.overall) * 10) / 10
    : 0;
  const direction = delta > 0 ? "up" : delta < 0 ? "down" : "flat";
  const chipClass =
    direction === "up"
      ? "bg-lime text-ink"
      : direction === "down"
        ? "bg-accent-soft text-accent"
        : "bg-paper text-muted ring-1 ring-line";
  const DeltaIcon =
    direction === "up"
      ? ArrowUpRight
      : direction === "down"
        ? ArrowDownRight
        : Minus;
  const deltaLabel =
    direction === "up"
      ? `+${delta.toFixed(1)}`
      : direction === "down"
        ? `−${Math.abs(delta).toFixed(1)}`
        : t("report.progressNoChange");

  return (
    <section aria-label={t("last.label")} className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-10">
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
            {previous ? (
              <p
                data-last-progress
                className="mt-2 text-xs leading-relaxed text-muted"
              >
                <span className="whitespace-nowrap">
                  {t("report.progressOverall")}{" "}
                  <span className="font-medium text-ink/80">
                    {formatBand(previous.overall)} → {formatBand(report.overall)}
                  </span>
                </span>{" "}
                <span className="whitespace-nowrap">
                  <span
                    data-last-progress-chip
                    className={`mr-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 align-[1px] text-[11px] font-semibold ${chipClass}`}
                  >
                    <DeltaIcon size={12} aria-hidden />
                    {deltaLabel}
                  </span>
                  {t("report.progressSince")}
                </span>
              </p>
            ) : null}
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
            href={retakeHref(report.mode, report.testId)}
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
