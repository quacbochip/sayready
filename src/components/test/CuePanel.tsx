"use client";

import { Clock, NotebookPen, Type } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

import { AnswerCard } from "./AnswerCard";
import { PRIMARY, SECONDARY, TEXT_BTN } from "./styles";

export interface CuePanelProps {
  notes: string;
  onNotesChange: (value: string) => void;
  onStartPrep: () => void;
  onSkipPrep: () => void;
  onBeginTyped: () => void;
  handsFree?: boolean;
}

/** Part 2 starting panel with optional notes and prep controls. */
export function CuePanel({
  notes,
  onNotesChange,
  onStartPrep,
  onSkipPrep,
  onBeginTyped,
  handsFree = false,
}: CuePanelProps) {
  const { t } = useI18n();
  return (
    <AnswerCard
      eyebrow={t("cue.eyebrow")}
      title={t("cue.title")}
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <NotebookPen size={19} aria-hidden />
        </span>
      }
    >
      {handsFree ? (
        <>
          <p className="text-sm leading-relaxed text-muted">
            {t("cue.handsFreeBody")}
          </p>
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onBeginTyped}
              className={`${TEXT_BTN} w-full`}
            >
              <Type size={14} aria-hidden />
              {t("cue.typeInstead")}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-muted">{t("cue.body")}</p>
          <label
            htmlFor="part2-notes"
            className="mt-5 block text-xs font-semibold text-ink/70"
          >
            {t("cue.notesLabel")}
          </label>
          <textarea
            id="part2-notes"
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            rows={4}
            maxLength={500}
            placeholder={t("cue.notesPlaceholder")}
            className="mt-2 w-full resize-none rounded-2xl border-0 bg-cream p-4 text-base leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none"
          />
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onStartPrep}
              className={`${PRIMARY} w-full py-3.5`}
            >
              <Clock size={16} aria-hidden />
              {t("cue.startPrep")}
            </button>
            <button
              type="button"
              onClick={onSkipPrep}
              className={`${SECONDARY} w-full`}
            >
              {t("cue.skipPrep")}
            </button>
            <button
              type="button"
              onClick={onBeginTyped}
              className={`${TEXT_BTN} w-full`}
            >
              <Type size={14} aria-hidden />
              {t("cue.typeInstead")}
            </button>
          </div>
        </>
      )}
    </AnswerCard>
  );
}
