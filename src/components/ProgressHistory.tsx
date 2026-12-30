"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, Minus } from "lucide-react";

import { clientIdHeaders, getClientId } from "@/lib/client-id";
import { formatDateLang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { useProgressHistory } from "@/lib/progress-store";
import { formatBand } from "@/lib/report-utils";
import type { CriterionKey } from "@/lib/types";

const CRITERION_KEYS: CriterionKey[] = [
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
];

const CRITERION_COLORS: Record<CriterionKey, string> = {
  fluency: "#a8401c",
  vocabulary: "#14261f",
  grammar: "#5c8f6b",
  pronunciation: "#b98a2e",
};

interface HistoryRow {
  id: string;
  createdAt: string;
  mode: string;
  testTitle?: string;
  overall: number;
  criteria: Partial<Record<CriterionKey, number | null>>;
  reportSource: string | null;
}

interface HistoryResponse {
  attempts?: {
    id: string;
    reportId: string | null;
    createdAt: string;
    mode: string;
    testTitle: string;
    overall: number | null;
    reportSource: string | null;
    criteria: Partial<Record<CriterionKey, number | null>>;
  }[];
  available?: boolean;
}

function bandValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function roundBand(value: number): number {
  return Math.round(value * 10) / 10;
}

export function ProgressHistory() {
  const { lang, t } = useI18n();
  const localHistory = useProgressHistory();
  const [serverRows, setServerRows] = useState<HistoryRow[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const clientId = getClientId();
      if (!clientId) {
        if (active) setServerRows([]);
        return;
      }
      try {
        const response = await fetch("/api/history", {
          headers: clientIdHeaders(),
          cache: "no-store",
        });
        if (!response.ok) throw new Error("history_failed");
        const data = (await response.json()) as HistoryResponse;
        if (!active) return;
        if (data.available === false) setLoadFailed(true);
        const rows: HistoryRow[] = [];
        for (const item of data.attempts ?? []) {
          const overall = bandValue(item.overall);
          if (overall === null) continue;
          const criteria: Partial<Record<CriterionKey, number | null>> = {};
          for (const key of CRITERION_KEYS) {
            criteria[key] = bandValue(item.criteria?.[key]);
          }
          rows.push({
            id: item.reportId || item.id,
            createdAt: item.createdAt,
            mode: item.mode,
            testTitle: item.testTitle,
            overall,
            criteria,
            reportSource: item.reportSource,
          });
        }
        setServerRows(rows);
      } catch {
        if (!active) return;
        setLoadFailed(true);
        setServerRows([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const map = new Map<string, HistoryRow>();
    for (const entry of localHistory) {
      const overall = bandValue(entry.overall);
      if (overall === null) continue;
      const criteria: Partial<Record<CriterionKey, number | null>> = {};
      for (const key of CRITERION_KEYS) {
        criteria[key] = bandValue(entry.criteria[key]);
      }
      map.set(entry.id, {
        id: entry.id,
        createdAt: entry.createdAt,
        mode: entry.mode,
        testTitle: entry.testTitle,
        overall,
        criteria,
        reportSource: null,
      });
    }
    // Server rows replace local rows with the same report id and may add
    // tests from earlier visits to this browser.
    for (const row of serverRows ?? []) {
      map.set(row.id, row);
    }
    return Array.from(map.values())
      .filter((row) => !Number.isNaN(new Date(row.createdAt).getTime()))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 30);
  }, [localHistory, serverRows]);

  const loading = serverRows === null;
  const chronological = useMemo(() => [...rows].reverse(), [rows]);

  const criterionStats = useMemo(() => {
    return CRITERION_KEYS.map((key) => {
      const values = chronological
        .map((row) => row.criteria[key])
        .filter((value): value is number => typeof value === "number");
      const latest = values.length > 0 ? values[values.length - 1] : null;
      const avg = average(values);
      const delta =
        values.length >= 2 ? roundBand(values[values.length - 1] - values[0]) : null;
      return { key, values, latest, average: avg, delta };
    });
  }, [chronological]);

  const weakest = useMemo(() => {
    const scored = criterionStats.filter((item) => item.average !== null);
    if (scored.length === 0) return null;
    let best = scored[0];
    for (const item of scored) {
      if ((item.average ?? 9) < (best.average ?? 9)) best = item;
    }
    return best;
  }, [criterionStats]);

  const criterionLabel = (key: CriterionKey) => t(`progress.criterion.${key}`);
  const modeLabel = (mode: string) =>
    mode === "quick" ? t("progress.mode.quick") : t("progress.mode.full");

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("progress.eyebrow")}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
          {t("progress.title")}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          {t("progress.subtitle")}
        </p>
      </div>

      {loadFailed ? (
        <p
          role="status"
          className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent"
        >
          {t("progress.failed")}
        </p>
      ) : null}

      {loading && rows.length === 0 ? (
        <p role="status" className="mt-12 text-sm font-medium text-muted">
          {t("progress.loading")}
        </p>
      ) : null}

      {!loading && rows.length === 0 ? (
        <section className="mt-10 flex flex-col items-center rounded-[1.75rem] bg-cream px-6 py-14 text-center ring-1 ring-line">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-paper text-accent ring-1 ring-line">
            <BarChart3 size={26} aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
            {t("progress.emptyTitle")}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {t("progress.emptyBody")}
          </p>
          <Link
            href="/test"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
          >
            {t("progress.start")}
            <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      ) : null}

      {rows.length > 0 ? (
        <>
          {weakest && weakest.latest !== null && weakest.average !== null ? (
            <section className="mt-8 flex flex-col gap-2 rounded-[1.75rem] bg-cream p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  {t("progress.weakest")}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {criterionLabel(weakest.key)}{" "}
                  <span className="text-accent">
                    {formatBand(roundBand(weakest.average))}
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted">
                  {rows.length > 1
                    ? t("progress.weakestBody", {
                        count: rows.length,
                        latest: formatBand(weakest.latest),
                      })
                    : t("progress.weakestOne")}
                </p>
              </div>
              <Link
                href="/test"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                {t("progress.start")}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </section>
          ) : null}

          <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {criterionStats.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl bg-paper p-4 ring-1 ring-line"
              >
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CRITERION_COLORS[item.key] }}
                    aria-hidden
                  />
                  {criterionLabel(item.key)}
                </p>
                <p className="mt-2 font-display text-3xl font-semibold leading-none text-ink">
                  {item.latest === null ? "—" : formatBand(item.latest)}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {t("progress.average")}:{" "}
                  <span className="font-medium text-ink/80">
                    {item.average === null ? "—" : formatBand(roundBand(item.average))}
                  </span>
                </p>
                <p className="mt-1.5 text-xs text-muted">
                  {item.delta === null ? (
                    <span>{t("progress.change")}: —</span>
                  ) : item.delta === 0 ? (
                    <span>{t("progress.noChange")}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[11px] font-semibold text-ink">
                      <ArrowUpRight size={12} aria-hidden />
                      {item.delta > 0
                        ? `+${item.delta.toFixed(1)}`
                        : `−${Math.abs(item.delta).toFixed(1)}`}{" "}
                      {t("progress.sinceFirst")}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-6 rounded-[1.75rem] bg-cream p-5 ring-1 ring-line sm:p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                  {t("progress.trend")}
                </h2>
                <p className="text-sm text-muted">{t("progress.trendSubtitle")}</p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {criterionStats.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CRITERION_COLORS[item.key] }}
                      aria-hidden
                    />
                    {criterionLabel(item.key)}
                  </span>
                ))}
              </div>
            </div>
            <div className="sm:hidden">
              <ProgressChart
                rows={chronological}
                labelFor={(key) => criterionLabel(key)}
                ariaLabel={t("progress.chartAria")}
                compact
              />
            </div>
            <div className="hidden sm:block">
              <ProgressChart
                rows={chronological}
                labelFor={(key) => criterionLabel(key)}
                ariaLabel={t("progress.chartAria")}
              />
            </div>
          </section>

          <section className="mt-6">
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                {t("progress.tests")}
              </h2>
              <p className="text-sm text-muted">
                {rows.length === 1
                  ? t("progress.testsCountOne")
                  : t("progress.testsCount", { count: rows.length })}
              </p>
            </div>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {rows.map((row) => {
                const dateLabel = formatDateLang(row.createdAt, lang);
                const sourceLabel =
                  row.reportSource === "ai"
                    ? t("progress.aiReview")
                    : row.reportSource === "practice"
                      ? t("progress.practiceEstimate")
                      : "";
                return (
                  <li
                    key={row.id}
                    className="rounded-2xl bg-paper p-4 ring-1 ring-line"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">
                          {row.testTitle || modeLabel(row.mode)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {dateLabel}
                          {row.testTitle ? ` · ${modeLabel(row.mode)}` : ""}
                          {sourceLabel ? ` · ${sourceLabel}` : ""}
                        </p>
                      </div>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink font-display text-lg font-semibold text-paper">
                        {formatBand(row.overall)}
                      </span>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:grid-cols-4">
                      {CRITERION_KEYS.map((key) => {
                        const band = row.criteria[key];
                        return (
                          <div key={key} className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: CRITERION_COLORS[key] }}
                              aria-hidden
                            />
                            <dt className="truncate text-muted">
                              {criterionLabel(key)}
                            </dt>
                            <dd className="ml-auto font-semibold text-ink/85">
                              {typeof band === "number" ? formatBand(band) : "—"}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : null}

      <p className="mt-10 flex items-start gap-2 text-xs leading-relaxed text-muted">
        <Minus size={14} aria-hidden className="mt-0.5 shrink-0 opacity-60" />
        {t("progress.privacyNote")}
      </p>
    </main>
  );
}

function ProgressChart({
  rows,
  labelFor,
  ariaLabel,
  compact = false,
}: {
  rows: HistoryRow[];
  labelFor: (key: CriterionKey) => string;
  ariaLabel: string;
  compact?: boolean;
}) {
  const width = compact ? 360 : 640;
  const height = compact ? 210 : 230;
  const padLeft = compact ? 24 : 28;
  const padRight = compact ? 12 : 14;
  const padTop = 14;
  const padBottom = compact ? 24 : 26;
  const fontSize = compact ? 11 : 12;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const count = rows.length;
  const xFor = (index: number) =>
    count <= 1 ? padLeft + innerW / 2 : padLeft + (index / (count - 1)) * innerW;
  const yFor = (band: number) => padTop + (1 - Math.min(9, Math.max(0, band)) / 9) * innerH;
  const gridBands = [9, 6, 3, 0];
  const dateLabel = (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return `${date.getDate()}/${date.getMonth() + 1}`;
  };
  const labelEvery = Math.max(1, Math.ceil(count / (compact ? 4 : 6)));
  // Keep one x-axis label per date, with the last test always represented.
  const dateTicks: { id: string; x: number; label: string }[] = [];
  let lastTickDate = "";
  rows.forEach((row, index) => {
    if (index % labelEvery !== 0 && index !== count - 1) return;
    const label = dateLabel(row.createdAt);
    if (!label || label === lastTickDate) return;
    lastTickDate = label;
    dateTicks.push({ id: row.id, x: xFor(index), label });
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="mt-4 h-auto w-full"
    >
      {gridBands.map((band) => (
        <g key={band}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={yFor(band)}
            y2={yFor(band)}
            stroke="#e2dccf"
            strokeWidth={1}
          />
          <text
            x={padLeft - 8}
            y={yFor(band) + 4}
            textAnchor="end"
            fontSize={fontSize}
            fill="#57665d"
          >
            {band}
          </text>
        </g>
      ))}
      {CRITERION_KEYS.map((key) => {
        const points = rows
          .map((row, index) => {
            const band = row.criteria[key];
            return typeof band === "number"
              ? { x: xFor(index), y: yFor(band) }
              : null;
          })
          .filter((point): point is { x: number; y: number } => point !== null);
        if (points.length === 0) return null;
        return (
          <g key={key}>
            {points.length > 1 ? (
              <polyline
                fill="none"
                stroke={CRITERION_COLORS[key]}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              />
            ) : null}
            {points.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r={3.2}
                fill={CRITERION_COLORS[key]}
              >
                <title>{`${labelFor(key)}: ${formatBand((9 - ((point.y - padTop) / innerH) * 9))}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
      {dateTicks.map((tick) => (
        <text
          key={tick.id}
          x={tick.x}
          y={height - 8}
          textAnchor="middle"
          fontSize={fontSize}
          fill="#57665d"
        >
          {tick.label}
        </text>
      ))}
    </svg>
  );
}
