"use client";

import { useState } from "react";
import { Bookmark, Info } from "lucide-react";
import { useAuth, useClerk } from "@clerk/nextjs";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";

const CLERK_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function ClerkSaveActions({ onLater }: { onLater: () => void }) {
  const { t } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
      {isLoaded && isSignedIn ? (
        <span className="rounded-full bg-paper px-4 py-3 text-sm font-semibold text-ink ring-1 ring-line">
          {t("report.accountConnected")}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => {
            captureEvent("sign_in_clicked", { place: "save_prompt" });
            openSignIn();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          {t("report.googleLogin")}
        </button>
      )}
      <button
        type="button"
        onClick={onLater}
        className="inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
      >
        {t("report.later")}
      </button>
    </div>
  );
}

/**
 * Optional save prompt shown only after the full report.
 * Login is not required and no account is created here.
 */
export function SaveReportPrompt() {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(false);
  const [showLoginNotice, setShowLoginNotice] = useState(false);

  if (dismissed) return null;

  return (
    <section className="no-print mt-8 rounded-[1.75rem] bg-sage/40 p-6 ring-1 ring-ink/10 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
            <Bookmark size={18} className="text-accent" aria-hidden />
            {t("report.savedPromptTitle")}
          </p>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/70">
            {t("report.savedPromptBody")}
          </p>
        </div>
        {CLERK_ENABLED ? (
          <ClerkSaveActions onLater={() => setDismissed(true)} />
        ) : (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowLoginNotice(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              {t("report.googleLogin")}
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
            >
              {t("report.later")}
            </button>
          </div>
        )}
      </div>
      {showLoginNotice ? (
        <p
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-line"
        >
          <Info size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <span>{t("report.loginSoon")}</span>
        </p>
      ) : null}
    </section>
  );
}
