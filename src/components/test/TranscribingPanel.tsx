"use client";

import { LoaderCircle } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

import { RECORDING_BARS } from "./constants";

/** Short loading panel shown while the recording is being transcribed. */
export function TranscribingPanel() {
  const { t } = useI18n();
  return (
    <section
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-center text-paper ring-1 ring-ink sm:p-10"
    >
      <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/10 text-lime">
          <LoaderCircle size={26} className="animate-spin" aria-hidden />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em]">
          {t("transcribing.title")}
        </h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-paper/60">
          {t("transcribing.body")}
        </p>
        <div aria-hidden className="mx-auto mt-6 flex h-8 w-fit items-end gap-1">
          {RECORDING_BARS.slice(0, 14).map((height, index) => (
            <span
              key={index}
              className="wave-bar w-1 rounded-full bg-lime/50"
              style={{
                height: `${height}%`,
                animationDelay: `${(index % 5) * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
