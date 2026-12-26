"use client";

import { Check, Clock, Mic, Volume2 } from "lucide-react";

import type { TurnState } from "@/lib/hands-free";
import { useI18n } from "@/lib/i18n/provider";

export interface TurnBannerProps {
  turn: TurnState | null;
  handsFree: boolean;
}

/** Clear banner that shows whose turn it is: examiner or candidate. */
export function TurnBanner({ turn, handsFree }: TurnBannerProps) {
  const { t } = useI18n();
  if (!turn) return null;

  let label = t("turn.youLabel");
  let title = t("turn.youReviewTitle");
  let hint = handsFree
    ? t("turn.youReviewHintHandsFree")
    : t("turn.youReviewHint");
  let icon = <Check size={20} strokeWidth={2.4} aria-hidden />;
  let shell = "bg-cream text-ink ring-line";
  let iconShell = "bg-white/70 text-ink";

  if (turn === "examiner") {
    label = t("turn.examinerLabel");
    title = t("turn.examinerTitle");
    hint = t("turn.examinerHint");
    icon = <Volume2 size={20} aria-hidden />;
    shell = "bg-ink text-paper ring-ink";
    iconShell = "bg-white/15 text-lime";
  } else if (turn === "prep") {
    label = t("turn.prepLabel");
    title = t("turn.prepTitle");
    hint = handsFree ? t("turn.prepHintHandsFree") : t("turn.prepHintTap");
    icon = <Clock size={20} aria-hidden />;
    shell = "bg-sage text-ink ring-ink/10";
    iconShell = "bg-white/50 text-ink";
  } else if (turn === "you-speaking") {
    title = t("turn.youSpeakTitle");
    hint = handsFree ? t("turn.youSpeakHintHandsFree") : t("turn.youSpeakHintTap");
    icon = <Mic size={20} aria-hidden />;
    shell = "bg-accent text-white ring-accent";
    iconShell = "bg-white/20 text-white";
  } else if (turn === "you-ready") {
    title = handsFree
      ? t("turn.youReadyTitleHandsFree")
      : t("turn.youReadyTitleTap");
    hint = handsFree
      ? t("turn.youReadyHintHandsFree")
      : t("turn.youReadyHintTap");
    icon = <Mic size={20} aria-hidden />;
    shell = "bg-accent-soft text-ink ring-accent/25";
    iconShell = "bg-white/60 text-accent";
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mt-6 flex items-center gap-3.5 rounded-2xl px-4 py-3.5 ring-1 sm:px-5 ${shell}`}
    >
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${iconShell}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-70">
          {label}
        </p>
        <p className="font-display text-lg font-semibold leading-tight sm:text-xl">
          {title}
        </p>
        <p className="mt-0.5 text-xs leading-snug opacity-80">{hint}</p>
      </div>
    </div>
  );
}
