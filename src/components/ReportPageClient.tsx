"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";

import { ReportView } from "@/components/ReportView";
import {
  getStoredReportSnapshot,
  subscribeStoredReport,
} from "@/lib/report-store";
import type { StoredReport } from "@/lib/types";

function getLoadingSnapshot(): undefined {
  return undefined;
}

function ReportSkeleton() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-5 pb-20 pt-10 sm:px-8">
      <div className="h-4 w-28 rounded-full bg-line" />
      <div className="mt-6 h-14 w-2/3 rounded-2xl bg-line" />
      <div className="mt-3 h-4 w-80 max-w-full rounded-full bg-line/80" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="h-80 rounded-[2.25rem] bg-line" />
        <div className="h-80 rounded-[2.25rem] bg-line/70" />
      </div>
      <div className="mt-6 h-16 rounded-2xl bg-line/70" />
      <div className="mt-10 h-48 rounded-[2rem] bg-line/70" />
    </main>
  );
}

export function ReportPageClient() {
  const stored = useSyncExternalStore<StoredReport | null | undefined>(
    subscribeStoredReport,
    getStoredReportSnapshot,
    getLoadingSnapshot,
  );

  if (stored === undefined) return <ReportSkeleton />;

  if (stored === null) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-cream text-accent ring-1 ring-line">
          <FileText size={26} aria-hidden />
        </span>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          No report yet
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
          Your report will appear here.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
          Take a full mock or quick practice test. When you finish, you&apos;ll
          get an estimated band, four criterion scores and a plan for what to
          practise next.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/test"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            Start a mock test
            <ArrowRight size={16} aria-hidden />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold text-ink/70 transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden />
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  return <ReportView report={stored.report} answers={stored.answers} />;
}
