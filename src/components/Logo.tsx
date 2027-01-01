"use client";

import Link from "next/link";
import { AudioLines } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

export function Logo({
  compact = false,
  hideWordmarkOnMobile = false,
}: {
  compact?: boolean;
  hideWordmarkOnMobile?: boolean;
}) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center gap-2.5">
      <Link
        href="/"
        className="group inline-flex items-center gap-2.5 rounded-xl"
      >
        <span
          className={`grid place-items-center rounded-[13px] bg-ink text-paper transition-transform duration-200 group-hover:-rotate-6 ${
            compact ? "h-8 w-8" : "h-8 w-8 sm:h-9 sm:w-9"
          }`}
        >
          <AudioLines size={compact ? 16 : 18} strokeWidth={2.4} aria-hidden />
        </span>
        <span
          className={`font-display font-semibold leading-none tracking-[-0.025em] text-ink ${
            compact ? "text-[1.35rem]" : "text-[1.35rem] sm:text-[1.55rem]"
          } ${hideWordmarkOnMobile ? "hidden sm:inline" : ""}`}
        >
          SayThi<span className="text-accent">.</span>
        </span>
      </Link>
      <span
        title={t("logo.betaTitle")}
        className="hidden min-[360px]:inline-flex rounded-full bg-accent-soft px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-accent ring-1 ring-accent/20"
      >
        {t("logo.beta")}
      </span>
    </span>
  );
}
