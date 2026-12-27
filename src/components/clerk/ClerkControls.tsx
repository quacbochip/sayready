"use client";

import { ClerkProvider, UserButton, useAuth, useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

import { captureEvent } from "@/lib/analytics";
import {
  registerOpenSignIn,
  requestSignIn,
  setClerkStatus,
} from "@/lib/clerk-bridge";
import { useI18n } from "@/lib/i18n/provider";

const SIGN_IN_BUTTON =
  "inline-flex whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream sm:px-3 sm:text-sm";

function ClerkHeaderButton() {
  const { t } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  useEffect(() => {
    registerOpenSignIn(() => openSignIn());
    return () => registerOpenSignIn(null);
  }, [openSignIn]);

  useEffect(() => {
    setClerkStatus({ loaded: isLoaded, signedIn: Boolean(isSignedIn) });
  }, [isLoaded, isSignedIn]);

  if (isLoaded && isSignedIn) return <UserButton />;

  return (
    <button
      type="button"
      onClick={() => {
        captureEvent("sign_in_clicked", { place: "header" });
        requestSignIn();
      }}
      className={SIGN_IN_BUTTON}
    >
      {t("nav.signIn")}
    </button>
  );
}

/** Clerk sign-in button and account menu. Mounts only after Clerk is active. */
export function ClerkControls({ publishableKey }: { publishableKey: string }) {
  return (
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      <ClerkHeaderButton />
    </ClerkProvider>
  );
}
