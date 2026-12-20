"use client";

import { UserButton, useAuth, useClerk } from "@clerk/nextjs";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";

const CLERK_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function ClerkControls() {
  const { t } = useI18n();
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  if (!isLoaded) return null;
  if (isSignedIn) return <UserButton />;

  return (
    <button
      type="button"
      onClick={() => {
        captureEvent("sign_in_clicked", { place: "header" });
        openSignIn();
      }}
      className="inline-flex whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream sm:px-3 sm:text-sm"
    >
      {t("nav.signIn")}
    </button>
  );
}

/** Optional Clerk sign-in button and account menu for the header. */
export function AuthControls() {
  if (!CLERK_ENABLED) return null;
  return <ClerkControls />;
}
