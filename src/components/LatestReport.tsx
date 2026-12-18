"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import { formatBand, formatDate } from "@/lib/report-utils";
import {
  getServerReportSnapshot,
  getStoredReportSnapshot,
  subscribeStoredReport,
} from "@/lib/report-store";

export function LatestReport() {
  const stored = useSyncExternalStore(
    subscribeStoredReport,
    getStoredReportSnapshot,
    getServerReportSnapshot,
  );

  if (!stored) return null;
  const { report } = stored;
  const dateLabel = formatDate(report.createdAt);

  return (
    <section
      aria-label="Your last mock test"
      className="mx-auto max-w-6xl px-5 pt-10 sm:px-8"
    >
      <div className="animate-fade-up flex flex-col gap-4 rounded-[1.75rem] bg-cream p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink text-paper">
            <span className="font-display text-2xl font-semibold leading-none">
              {formatBand(report.overall)}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Your last mock test
            </p>
            <p className="mt-1 font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
              Estimated Band {formatBand(report.overall)} · {report.levelLabel}
            </p>
            <p className="mt-1 text-xs text-muted">
              {report.testTitle
                ? `${report.testTitle} · ${
                    report.mode === "quick" ? "Quick practice" : "Full mock"
                  }`
                : report.mode === "quick"
                  ? "Quick practice"
                  : "Full mock test"}
              {dateLabel ? ` · ${dateLabel}` : ""}
              {" · "}
              {report.source === "ai" ? "AI review" : "Practice estimate"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:shrink-0">
          <Link
            href="/report"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 sm:flex-none"
          >
            View report
            <ArrowRight size={15} aria-hidden />
          </Link>
          <Link
            href="/test"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2.5 text-sm font-semibold text-ink/70 transition-colors hover:bg-paper hover:text-ink"
          >
            Retake
            <ChevronRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
