"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  ScoringFailureSummary,
  ScoringHealthSnapshot,
} from "@/lib/assessment/scoring-health";

interface ScoringHealthResponse extends ScoringHealthSnapshot {
  queue: { waiting: number; running: number; limit: number };
}

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-all hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50";

function seconds(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`;
  return `${Math.round(ms / 100) / 10}s`;
}

function percent(rate: number | null): string {
  if (rate === null) return "—";
  return `${Math.round(rate * 100)}%`;
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] bg-cream p-4 ring-1 ring-line">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
        {value}
      </p>
    </div>
  );
}

function FailureRow({ item }: { item: ScoringFailureSummary }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-3.5 py-2.5 text-sm ring-1 ring-line">
      <span className="font-medium text-ink">
        {item.outcome === "failed" ? "Scoring job failed" : "Practice fallback"}
        {item.error ? ` (${item.error})` : ""}
      </span>
      <span className="text-xs text-muted">
        {item.mode} · {seconds(item.durationMs)} ·{" "}
        {new Date(item.at).toLocaleString()}
      </span>
    </li>
  );
}

/**
 * Admin panel for scoring failures and latency. Shows numbers since the
 * server started, the alert state and the last few failures.
 */
export function ScoringHealthPanel({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const [data, setData] = useState<ScoringHealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/scoring-health", {
        cache: "no-store",
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const body = (await response.json().catch(() => ({}))) as Partial<ScoringHealthResponse> & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(body.error || "We could not load scoring health.");
      }
      setData(body as ScoringHealthResponse);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not load scoring health. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <section className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            Scoring health
          </p>
          <h1 className="mt-2 font-display text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
            Scoring failures and speed.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            Numbers since the server started. An alert email and a Sentry
            error go out when the failure rate or the p95 scoring time crosses
            a threshold.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className={PRIMARY}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {error}
        </p>
      ) : null}

      {!data && loading ? (
        <p className="mt-8 text-sm text-muted">Loading scoring health…</p>
      ) : null}

      {data ? (
        <>
          <div
            role="status"
            className={`mt-6 rounded-2xl px-4 py-3 text-sm leading-relaxed ring-1 ${
              data.alert.active
                ? "bg-accent-soft text-ink/90 ring-accent/25"
                : "bg-sage/70 text-ink/85 ring-ink/10"
            }`}
          >
            {data.alert.active
              ? `Alert active since ${data.alert.since ? new Date(data.alert.since).toLocaleString() : "now"}: ${data.alert.summary ?? data.alert.reasonLabel}`
              : "No alert. Scoring is inside the thresholds."}
            {data.alert.lastSentAt
              ? ` Last alert sent ${new Date(data.alert.lastSentAt).toLocaleString()}.`
              : ""}
            {data.aiConfigured
              ? ""
              : " AI scoring is not configured, so the practice estimator is expected."}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Jobs scored" value={String(data.total)} />
            <StatCard label="AI reports" value={String(data.aiCount)} />
            <StatCard
              label="Practice fallback"
              value={String(data.practiceCount)}
            />
            <StatCard label="Failed jobs" value={String(data.failedCount)} />
            <StatCard label="Failure rate" value={percent(data.failureRate)} />
            <StatCard
              label="p50 scoring time"
              value={seconds(data.latencyMs.p50)}
            />
            <StatCard
              label="p95 scoring time"
              value={seconds(data.latencyMs.p95)}
            />
            <StatCard
              label="Slow jobs"
              value={String(data.slowCount)}
            />
            <StatCard
              label="Queue waiting"
              value={`${data.queue.waiting} / ${data.queue.limit} running`}
            />
            <StatCard
              label="Last window"
              value={`${data.windowEvents} jobs`}
            />
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Thresholds: at least {data.thresholds.minJobs} jobs in the last{" "}
            {data.thresholds.window}, failure rate{" "}
            {Math.round(data.thresholds.failureRate * 100)}%, p95 scoring time{" "}
            {Math.round(data.thresholds.p95Ms / 1000)}s, alert cooldown{" "}
            {Math.round(data.thresholds.cooldownMs / 60000)} min.
          </p>

          <h2 className="mt-8 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
            Recent failures
          </h2>
          {data.recentFailures.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              No failed jobs or practice fallbacks yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.recentFailures.map((item, index) => (
                <FailureRow
                  key={`${item.at}-${index}`}
                  item={item}
                />
              ))}
            </ul>
          )}
        </>
      ) : null}
    </section>
  );
}
