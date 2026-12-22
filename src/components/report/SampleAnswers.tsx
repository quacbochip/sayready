"use client";

import { useState, type ReactElement } from "react";
import {
  Headphones,
  LoaderCircle,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from "lucide-react";

import { examinerText } from "@/hooks/useExaminerVoice";
import { useSampleVoice } from "@/hooks/useSampleVoice";
import { useI18n } from "@/lib/i18n/provider";
import type { Question } from "@/lib/questions";
import {
  fetchSampleAnswers,
  readCachedSamples,
  toSampleInput,
} from "@/lib/sample-answers-client";
import {
  SAMPLE_BANDS,
  type SampleBandAnswer,
} from "@/lib/sample-answers/key";

import { ClickableText } from "./ClickableText";

type LoadState = "idle" | "loading" | "ready" | "error";

/** Picks the sample band closest to the candidate's band, or 7 by default. */
function nearestBand(myBand?: number): number {
  if (typeof myBand !== "number" || !Number.isFinite(myBand)) return 7;
  return SAMPLE_BANDS.reduce((best, band) =>
    Math.abs(band - myBand) < Math.abs(best - myBand) ? band : best,
  );
}

/** Props for the sample answer panel inside one answer card. */
export interface SampleAnswersProps {
  question: Question;
  myBand?: number;
}

/**
 * Shows example answers for one question at band 5, 6, 7, 8 and 9.
 * Each band can be read as a short conversation: the question in a lower
 * voice and the sample answer in a higher voice.
 */
export function SampleAnswers({
  question,
  myBand,
}: SampleAnswersProps): ReactElement | null {
  const { t } = useI18n();
  const voice = useSampleVoice();
  const input = toSampleInput(question);
  const [status, setStatus] = useState<LoadState>("idle");
  const [examples, setExamples] = useState<SampleBandAnswer[] | null>(null);
  const [band, setBand] = useState<number>(() => nearestBand(myBand));

  if (!input) return null;

  const load = () => {
    const cached = readCachedSamples(input);
    if (cached) {
      setExamples(cached);
      setStatus("ready");
      return;
    }
    setStatus("loading");
    fetchSampleAnswers(input)
      .then((list) => {
        setExamples(list);
        setStatus("ready");
      })
      .catch(() => {
        setStatus("error");
      });
  };

  const selected =
    examples?.find((item) => item.band === band) ?? examples?.[0] ?? null;
  const isPlaying = selected !== null && voice.activeKey === String(selected.band);

  const handlePlay = () => {
    if (!selected) return;
    if (isPlaying) {
      voice.stop();
      return;
    }
    voice.play(String(selected.band), examinerText(question), selected.text);
  };

  return (
    <div className="no-print mt-5 rounded-2xl bg-cream p-4 ring-1 ring-line sm:p-5">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
        <Sparkles size={12} aria-hidden />
        {t("report.samplesTitle")}
      </p>

      {status === "idle" ? (
        <button
          type="button"
          onClick={load}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-sage/60"
        >
          {t("report.samplesShow")}
          <Headphones size={14} aria-hidden />
        </button>
      ) : null}

      {status === "loading" ? (
        <p
          role="status"
          className="mt-3 flex items-center gap-2 text-sm text-muted"
        >
          <LoaderCircle size={15} className="animate-spin" aria-hidden />
          {t("report.samplesLoading")}
        </p>
      ) : null}

      {status === "error" ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-ink/75">
            {t("report.samplesError")}
          </p>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-sage/60"
          >
            <RotateCcw size={12} aria-hidden />
            {t("report.samplesRetry")}
          </button>
        </div>
      ) : null}

      {status === "ready" && selected ? (
        <>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {t("report.samplesNote")}
          </p>
          <div
            role="group"
            aria-label={t("report.samplesTitle")}
            className="mt-3 flex flex-wrap gap-2"
          >
            {examples?.map((item) => (
              <button
                key={item.band}
                type="button"
                aria-pressed={item.band === selected.band}
                onClick={() => {
                  if (isPlaying) voice.stop();
                  setBand(item.band);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  item.band === selected.band
                    ? "bg-ink text-paper"
                    : "bg-paper text-ink/70 ring-1 ring-line hover:text-ink"
                }`}
              >
                {t("report.band", { band: item.band })}
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-xl bg-paper p-4 ring-1 ring-line">
            <p className="text-[15px] leading-relaxed text-ink/85">
              <ClickableText text={selected.text} />
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {voice.supported ? (
              <>
                <button
                  type="button"
                  onClick={handlePlay}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                >
                  {isPlaying ? (
                    <Square size={13} aria-hidden />
                  ) : (
                    <Play size={14} aria-hidden />
                  )}
                  {isPlaying ? t("report.samplesStop") : t("report.samplesPlay")}
                </button>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full bg-accent"
                    />
                    {t("report.samplesQuestionVoice")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-ink" />
                    {t("report.samplesAnswerVoice")}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-xs text-muted">
                {t("report.samplesUnsupported")}
              </p>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
