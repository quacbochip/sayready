"use client";

import dynamic from "next/dynamic";

import { useClerkGate } from "@/components/clerk/ClerkGate";
import { captureEvent } from "@/lib/analytics";
import { requestSignIn } from "@/lib/clerk-bridge";
import { useI18n } from "@/lib/i18n/provider";

// Clerk code and scripts load in a separate chunk only when Clerk is active.
const ClerkControls = dynamic(
  () =>
    import("@/components/clerk/ClerkControls").then((mod) => mod.ClerkControls),
  { ssr: false },
);

const SIGN_IN_BUTTON =
  "inline-flex whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream sm:px-3 sm:text-sm";

/** Optional Clerk sign-in button and account menu for the header. */
export function AuthControls() {
  const { publishableKey, active, activate } = useClerkGate();
  const { t } = useI18n();

  if (!publishableKey) return null;

  if (active) {
    return <ClerkControls publishableKey={publishableKey} />;
  }

  return (
    <button
      type="button"
      data-clerk-trigger=""
      onClick={() => {
        captureEvent("sign_in_clicked", { place: "header" });
        requestSignIn();
        activate();
      }}
      className={SIGN_IN_BUTTON}
    >
      {t("nav.signIn")}
    </button>
  );
}
