"use client";

import type { ReactElement } from "react";

import { useI18n } from "@/lib/i18n/provider";

/** First keyboard stop on every page: jumps to the main content. */
export function SkipLink(): ReactElement {
  const { t } = useI18n();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-paper"
    >
      {t("nav.skipToContent")}
    </a>
  );
}
