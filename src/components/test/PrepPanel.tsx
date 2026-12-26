"use client";

import { Clock, Mic, Type } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import { formatTime } from "@/lib/report-utils";

import { AnswerCard } from "./AnswerCard";
import { PRIMARY, TEXT_BTN } from "./styles";

export interface PrepPanelProps {
  notes: string;
  onNotesChange: (value: string) => void;
  prepRemaining: number;
  prepSeconds: number;
  onReady: () => void;
  onBeginTyped: () => void;
  handsFree?: boolean;
}

/** Part 2 preparation countdown with notes and a ready action. */
export function PrepPanel({
  notes,
  onNotesChange,
  prepRemaining,
  prepSeconds,
  onReady,
  onBeginTyped,
  handsFree = false,
}: PrepPanelProps) {
  const { t } = useI18n();
  return (
    <AnswerCard
      eyebrow={t("prep.eyebrow")}
      title={t("prep.title")}
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <Clock size={19} aria-hidden />
        </span>
      }
    >
      <div className="relative overflow-hidden rounded-[1.5rem] bg-ink p-5 text-paper">
        <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-lime">
            {t("prep.timeLabel")}
          </p>
          <div className="mt-2 flex items-end justify-between gap-4">
            <span className="font-display text-5xl font-medium leading-none tabular-nums">
              {formatTime(prepRemaining)}
            </span>
            <span className="pb-1 text-xs text-paper/55">
              {t("prep.of", { time: formatTime(prepSeconds) })}
            </span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-lime transition-[width] duration-200"
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, (prepRemaining / Math.max(1, prepSeconds)) * 100),
                )}%`,
              }}
            />
          </div>
        </div>
      </div>

      {handsFree ? (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {t("prep.handsFreeHint")}
        </p>
      ) : null}

      <label
        htmlFor="part2-notes-prep"
        className="mt-5 block text-xs font-semibold text-ink/70"
      >
        {t("prep.notesLabel")}
      </label>
      <textarea
        id="part2-notes-prep"
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        rows={4}
        maxLength={500}
        placeholder={t("prep.notesPlaceholder")}
        className="mt-2 w-full resize-none rounded-2xl border-0 bg-cream p-4 text-base leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <div className="mt-5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onReady}
          className={`${PRIMARY} w-full py-3.5`}
        >
          <Mic size={16} aria-hidden />
          {t("prep.ready")}
        </button>
        <button
          type="button"
          onClick={onBeginTyped}
          className={`${TEXT_BTN} w-full`}
        >
          <Type size={14} aria-hidden />
          {t("prep.typeInstead")}
        </button>
      </div>
    </AnswerCard>
  );
}
