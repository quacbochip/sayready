"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  LoaderCircle,
  Mic,
  RotateCcw,
  Square,
  Type,
  Volume2,
} from "lucide-react";

import type { AnswerRecorderState, TestStep } from "./types";
import type { OrbState } from "./ExaminerOrb";
import { useI18n } from "@/lib/i18n/provider";

export interface ControlBarProps {
  orbState: OrbState;
  step: TestStep;
  recorderPhase: AnswerRecorderState["phase"];
  errorKind: AnswerRecorderState["errorKind"];
  handsFree: boolean;
  untimed: boolean;
  isLastQuestion: boolean;
  canNext: boolean;
  autoNextSeconds: number | null;
  micBlocked: boolean;
  micPrompt: boolean;
  waitingToRecord: boolean;
  onMicPress: () => void;
  onTypeInstead: () => void;
  onBackToSpeaking: () => void;
  onRepeat: () => void;
  onNext: () => void;
  onRerecord: () => void;
  onStartPrep: () => void;
  onSkipPrep: () => void;
}

const SMALL =
  "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-40";

const SMALL_OUTLINE = `${SMALL} text-ink/80 ring-1 ring-line hover:bg-cream`;

/** Fixed, thumb-friendly control bar at the bottom of the test screen. */
export function ControlBar({
  orbState,
  step,
  recorderPhase,
  handsFree,
  untimed,
  isLastQuestion,
  canNext,
  autoNextSeconds,
  micBlocked,
  micPrompt,
  waitingToRecord,
  onMicPress,
  onTypeInstead,
  onBackToSpeaking,
  onRepeat,
  onNext,
  onRerecord,
  onStartPrep,
  onSkipPrep,
}: ControlBarProps) {
  const { t } = useI18n();

  const inReview = recorderPhase === "review" && step !== "typed";
  const isTyped = step === "typed";
  const recording = recorderPhase === "recording";
  const transcribing = recorderPhase === "transcribing";
  const showNext = inReview || isTyped;
  const repeatEnabled =
    !isTyped && recorderPhase === "idle" && step !== "prep";

  type Primary = {
    label: string;
    icon: ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    tone: "ink" | "accent" | "muted";
    ariaLabel?: string;
  };

  let primary: Primary;
  if (showNext) {
    primary = {
      label: canNext
        ? autoNextSeconds != null
          ? t("run.autoNextIn", { seconds: autoNextSeconds })
          : isLastQuestion
            ? t("run.saveLast")
            : t("run.next")
        : t("run.needWords"),
      icon: <ArrowRight size={18} aria-hidden />,
      onClick: onNext,
      disabled: !canNext,
      tone: "ink",
    };
  } else if (micBlocked) {
    primary = {
      label: t("run.micBlocked"),
      icon: <AlertTriangle size={18} aria-hidden />,
      onClick: onMicPress,
      tone: "accent",
      ariaLabel: t("run.micBlocked"),
    };
  } else if (micPrompt) {
    primary = {
      label: t("run.micPrompt"),
      icon: <Mic size={18} aria-hidden />,
      onClick: onMicPress,
      tone: "accent",
      ariaLabel: t("run.micPrompt"),
    };
  } else if (recording) {
    primary = {
      label: t("run.micListening"),
      icon: <Square size={16} fill="currentColor" aria-hidden />,
      onClick: onMicPress,
      tone: "accent",
    };
  } else if (transcribing) {
    primary = {
      label: t("run.micProcessing"),
      icon: <LoaderCircle size={18} className="animate-spin" aria-hidden />,
      disabled: true,
      tone: "muted",
    };
  } else if (step === "cue") {
    primary = {
      label: t("run.prepStart"),
      icon: <Clock size={18} aria-hidden />,
      onClick: onStartPrep,
      tone: "ink",
    };
  } else if (step === "prep") {
    primary = {
      label: t("run.prepReady"),
      icon: <Mic size={18} aria-hidden />,
      onClick: onSkipPrep,
      tone: "ink",
    };
  } else if (orbState === "speaking" || waitingToRecord) {
    primary = {
      label: waitingToRecord ? t("run.micWait") : t("run.micListen"),
      icon: waitingToRecord ? (
        <Clock size={18} aria-hidden />
      ) : (
        <Volume2 size={18} aria-hidden />
      ),
      onClick: handsFree ? undefined : onMicPress,
      disabled: handsFree || waitingToRecord,
      tone: "muted",
    };
  } else {
    primary = {
      label: t("run.micReady"),
      icon: <Mic size={18} aria-hidden />,
      onClick: onMicPress,
      tone: "accent",
    };
  }

  const toneClass =
    primary.tone === "accent"
      ? "bg-accent text-white hover:bg-accent/90"
      : primary.tone === "ink"
        ? "bg-ink text-paper hover:bg-ink-2"
        : "bg-sage text-ink/70";

  return (
    <footer className="shrink-0 border-t border-line/70 bg-paper/95 px-3 pt-2.5 backdrop-blur-md sm:px-6">
      <div
        className="mx-auto flex w-full max-w-3xl flex-col gap-2"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {showNext && !canNext ? (
          <p
            role="status"
            className="text-center text-xs font-semibold text-accent"
          >
            {t("run.needWords")}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {!isTyped ? (
            <button
              type="button"
              onClick={onRepeat}
              disabled={!repeatEnabled}
              className={SMALL_OUTLINE}
            >
              <Volume2 size={14} aria-hidden />
              {t("run.repeat")}
            </button>
          ) : null}

          {inReview ? (
            <button type="button" onClick={onRerecord} className={SMALL_OUTLINE}>
              <RotateCcw size={14} aria-hidden />
              {t("review.rerecord")}
            </button>
          ) : null}

          {isTyped ? (
            <button
              type="button"
              onClick={onBackToSpeaking}
              className={SMALL_OUTLINE}
            >
              <Mic size={14} aria-hidden />
              {t("run.backToSpeaking")}
            </button>
          ) : (
            <button
              type="button"
              onClick={onTypeInstead}
              className={SMALL_OUTLINE}
            >
              <Type size={14} aria-hidden />
              {t("run.typeInstead")}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={primary.onClick}
          disabled={primary.disabled}
          aria-label={primary.ariaLabel ?? primary.label}
          className={`inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold tracking-[-0.01em] shadow-[0_14px_28px_-20px_rgba(20,38,31,0.65)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none active:scale-[0.99] ${toneClass}`}
        >
          {primary.icon}
          <span className="truncate">{primary.label}</span>
        </button>

        {!showNext && !micBlocked && !micPrompt && !transcribing ? (
          <p className="text-center text-[11px] leading-snug text-muted">
            {isTyped
              ? untimed
                ? t("run.typedHintQuick")
                : t("run.typedHintFull")
              : handsFree
                ? t("run.handsFreeHint")
                : t("run.tapHint")}
          </p>
        ) : null}
      </div>
    </footer>
  );
}
