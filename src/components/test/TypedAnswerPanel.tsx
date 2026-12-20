"use client";

import { ArrowRight, Mic, Type } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import { countWords } from "@/lib/report-utils";

import { AnswerCard } from "./AnswerCard";
import { PRIMARY, SECONDARY } from "./styles";

export interface TypedAnswerPanelProps {
  text: string;
  onChange: (value: string) => void;
  error: string | null;
  isLastQuestion: boolean;
  onSave: () => void;
  onBackToSpeaking: () => void;
}

/** Typing fallback panel for candidates who prefer not to record. */
export function TypedAnswerPanel({
  text,
  onChange,
  error,
  isLastQuestion,
  onSave,
  onBackToSpeaking,
}: TypedAnswerPanelProps) {
  const { t } = useI18n();
  return (
    <AnswerCard
      eyebrow={t("typed.eyebrow")}
      title={t("typed.title")}
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <Type size={19} aria-hidden />
        </span>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{t("typed.body")}</p>
      <p className="mt-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
          <Type size={12} aria-hidden />
          {t("typed.untimed")}
        </span>
      </p>
      <label htmlFor="typed-answer" className="sr-only">
        {t("typed.aria")}
      </label>
      <textarea
        id="typed-answer"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        rows={7}
        maxLength={6000}
        placeholder={t("typed.placeholder")}
        autoFocus
        className="mt-4 w-full resize-y rounded-2xl border-0 bg-cream p-4 text-base leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
        <span>{t("typed.wordCount", { count: countWords(text) })}</span>
        <span>{t("typed.minWords")}</span>
      </div>
      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {error}
        </p>
      ) : null}
      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onSave}
          className={`${PRIMARY} flex-1 py-3.5`}
        >
          {isLastQuestion ? t("typed.saveLast") : t("typed.saveNext")}
          <ArrowRight size={16} aria-hidden />
        </button>
        <button type="button" onClick={onBackToSpeaking} className={SECONDARY}>
          <Mic size={15} aria-hidden />
          {t("typed.backToSpeaking")}
        </button>
      </div>
    </AnswerCard>
  );
}
