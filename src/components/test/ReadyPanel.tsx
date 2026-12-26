"use client";

import Link from "next/link";
import { Clock, Mic, ShieldCheck, Type } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import type { Question } from "@/lib/questions";

import { AnswerCard } from "./AnswerCard";
import { ErrorCallout } from "./ErrorCallout";
import { TEXT_BTN } from "./styles";

export interface ReadyPanelProps {
  part: Question["part"];
  answerSeconds: number;
  error: string | null;
  onStart: () => void;
  onBeginTyped: () => void;
  handsFree?: boolean;
}

/** Idle answer panel that asks the candidate to start recording. */
export function ReadyPanel({
  part,
  answerSeconds,
  error,
  onStart,
  onBeginTyped,
  handsFree = false,
}: ReadyPanelProps) {
  const { t } = useI18n();
  return (
    <AnswerCard
      eyebrow={t("ready.eyebrow")}
      title={
        part === 2 ? t("ready.titlePart2") : t("ready.titleNormal")
      }
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Mic size={19} aria-hidden />
        </span>
      }
    >
      {error ? (
        <>
          <p
            role="alert"
            className="mb-2 text-sm font-semibold text-accent"
          >
            {t("rec.micError")}
          </p>
          <ErrorCallout message={error} />
        </>
      ) : null}
      <p className="text-sm leading-relaxed text-muted">{t("ready.body")}</p>

      <div className="mt-6 flex flex-col items-center rounded-[1.5rem] bg-cream px-5 py-7 text-center ring-1 ring-line">
        <button
          type="button"
          onClick={onStart}
          aria-label={t("ready.startAria")}
          className="grid h-[76px] w-[76px] place-items-center rounded-full bg-accent text-white shadow-[0_18px_36px_-14px_rgba(168,64,28,0.7)] transition-transform hover:scale-105 focus-visible:outline-ink active:scale-95"
        >
          <Mic size={29} strokeWidth={2.1} aria-hidden />
        </button>
        <p className="mt-4 text-sm font-semibold text-ink">
          {handsFree ? t("ready.handsFreeTap") : t("ready.tapStart")}
        </p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock size={13} aria-hidden />
          {part === 2
            ? t("ready.timingPart2")
            : t("ready.timingNormal", { seconds: answerSeconds })}
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-paper p-3.5 text-xs leading-relaxed text-muted ring-1 ring-line">
        <ShieldCheck
          size={15}
          className="mt-0.5 shrink-0 text-accent"
          aria-hidden
        />
        <span>
          {t("ready.consent")}{" "}
          <Link
            href="/privacy"
            className="font-semibold text-ink/80 underline-offset-2 hover:underline"
          >
            {t("footer.privacy")}
          </Link>
        </span>
      </div>

      <div className="mt-4 flex justify-center">
        <button type="button" onClick={onBeginTyped} className={TEXT_BTN}>
          <Type size={14} aria-hidden />
          {t("ready.typeInstead")}
        </button>
      </div>
      {part !== 2 ? (
        <p className="mt-2 text-center text-xs leading-relaxed text-muted">
          {t("ready.liveHint")}
        </p>
      ) : null}
    </AnswerCard>
  );
}
