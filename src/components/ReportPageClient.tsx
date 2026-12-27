"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import {
  getStoredReportSnapshot,
  subscribeStoredReport,
} from "@/lib/report-store";
import type { StoredReport } from "@/lib/types";

function getLoadingSnapshot(): undefined {
  return undefined;
}

function ReportLoading() {
  const { t } = useI18n();
  return (
    <main id="main-content" className="mx-auto flex max-w-2xl flex-col items-center px-5 py-24 text-center sm:px-8">
      <p role="status" className="text-sm font-medium text-muted">
        {t("report.loading")}
      </p>
    </main>
  );
}

// The full report view, dictionary and band samples load only when a saved
// report exists, so the empty report page stays light.
const ReportView = dynamic(
  () => import("@/components/ReportView").then((mod) => mod.ReportView),
  { ssr: false, loading: () => <ReportLoading /> },
);

export function ReportPageClient() {
  const { t } = useI18n();
  const stored = useSyncExternalStore<StoredReport | null | undefined>(
    subscribeStoredReport,
    getStoredReportSnapshot,
    getLoadingSnapshot,
  );

  if (stored === undefined) return <ReportLoading />;

  if (stored === null) {
    return (
      <main id="main-content" className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-cream text-accent ring-1 ring-line">
          <FileText size={26} aria-hidden />
        </span>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("report.noReportEyebrow")}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
          {t("report.noReportTitle")}
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
          {t("report.noReportBody")}
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/test"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            {t("report.startTest")}
            <ArrowRight size={16} aria-hidden />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold text-ink/70 transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden />
            {t("report.backHome")}
          </Link>
        </div>
      </main>
    );
  }

  return <ReportView report={stored.report} answers={stored.answers} />;
}
