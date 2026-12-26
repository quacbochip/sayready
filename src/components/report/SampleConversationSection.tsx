"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { ChevronDown, Headphones, Play, Square } from "lucide-react";

import { useSampleVoice } from "@/hooks/useSampleVoice";
import {
  cachedSignedAudioUrl,
  fetchSignedAudioUrl,
} from "@/lib/audio-client";
import {
  bandSampleAudioKey,
  bandSampleSpokenText,
  reportBandSampleConversation,
} from "@/lib/band-samples";
import { useI18n } from "@/lib/i18n/provider";
import type { Question, TestMode } from "@/lib/questions";
import { formatBand } from "@/lib/report-utils";

import { ClickableText } from "./ClickableText";

/** Props for the band sample conversation section on the report. */
export interface SampleConversationSectionProps {
  /** Overall band of the report, used to pick the sample band. */
  overall: number;
  /** Test id of the report, used to pick the test's own sample. */
  testId?: string;
  /** Test mode of the report. */
  mode: TestMode;
  /** Questions of the report, used to check the sample matches the test. */
  questions?: Question[];
}

/**
 * Shows a full mock speaking test conversation at band 6, 7 or 8, picked
 * from the overall band. The full conversation plays as one MP3 with the
 * examiner in a lower voice and the candidate in a higher voice. The full
 * text can be opened below the player.
 */
export function SampleConversationSection({
  overall,
  testId,
  mode,
  questions,
}: SampleConversationSectionProps): ReactElement {
  const { t } = useI18n();
  const voice = useSampleVoice();
  const sample = reportBandSampleConversation({
    overall,
    testId,
    mode,
    questions,
  });
  const band = sample.band;
  const key = bandSampleAudioKey(sample);
  const spokenText = bandSampleSpokenText(sample);
  const playerId = `sample-conversation-${band}`;
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  // Ask for the short-lived signed MP3 link when the section appears, so a
  // tap can start the MP3 at once (phone browsers only allow sound in a tap).
  useEffect(() => {
    mountedRef.current = true;
    void fetchSignedAudioUrl("samples", key);
    return () => {
      mountedRef.current = false;
    };
  }, [key]);

  const playing = voice.activeKey === playerId;

  const handlePlay = () => {
    if (playing) {
      voice.stop();
      return;
    }
    const ready = cachedSignedAudioUrl("samples", key);
    if (ready) {
      voice.play(playerId, spokenText, "", ready);
      return;
    }
    if (pendingRef.current) return;
    pendingRef.current = true;
    void fetchSignedAudioUrl("samples", key).then((url) => {
      pendingRef.current = false;
      if (!mountedRef.current) return;
      voice.play(playerId, spokenText, "", url ?? undefined);
    });
  };

  return (
    <section className="mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("report.sampleConversationEyebrow")}
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          {t("report.sampleConversationTitle", { band })}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {t("report.sampleConversationSubtitle", {
            overall: formatBand(overall),
            band,
          })}
        </p>
      </div>

      <div className="mt-7 rounded-[1.85rem] bg-cream p-5 ring-1 ring-line sm:p-7">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          <Headphones size={12} aria-hidden />
          {t("report.sampleConversationTopic", { topic: sample.topic })}
        </p>

        <div className="no-print mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          {voice.supported ? (
            <>
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                {playing ? (
                  <Square size={13} aria-hidden />
                ) : (
                  <Play size={14} aria-hidden />
                )}
                {playing ? t("report.samplesStop") : t("report.samplesPlay")}
              </button>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="h-2 w-2 rounded-full bg-accent"
                  />
                  {t("report.sampleConversationExaminerVoice")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-ink" />
                  {t("report.sampleConversationCandidateVoice")}
                </span>
              </p>
            </>
          ) : (
            <p className="text-xs text-muted">
              {t("report.samplesUnsupported")}
            </p>
          )}
        </div>

        <details className="group mt-5 rounded-2xl bg-paper ring-1 ring-line open:ring-ink/15">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 text-sm font-semibold text-ink">
            {t("report.sampleConversationText")}
            <ChevronDown
              size={16}
              className="shrink-0 text-muted transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="space-y-5 border-t border-line p-4 sm:p-5">
            {sample.parts.map((part) => (
              <div key={part.part}>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
                  {t(`run.part${part.part}`)}
                </p>
                <div className="mt-2.5 space-y-2.5">
                  {part.turns.map((turn, index) => (
                    <p
                      key={index}
                      className="text-[15px] leading-relaxed text-ink/85"
                    >
                      <span
                        className={`font-semibold ${
                          turn.speaker === "examiner"
                            ? "text-accent"
                            : "text-ink"
                        }`}
                      >
                        {turn.speaker === "examiner"
                          ? t("report.sampleConversationExaminer")
                          : t("report.sampleConversationCandidate")}
                        :{" "}
                      </span>
                      <ClickableText text={turn.text} />
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
