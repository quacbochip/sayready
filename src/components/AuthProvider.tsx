import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";

const publishableKey =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.CLERK_PUBLISHABLE_KEY;

/**
 * Wraps the app with Clerk when keys are configured.
 * Without keys the app renders as before and shows no sign-in controls.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (!publishableKey) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      {children}
    </ClerkProvider>
  );
}
