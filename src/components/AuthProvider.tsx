import type { ReactNode } from "react";

import { ClerkGate } from "@/components/clerk/ClerkGate";

const publishableKey =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.CLERK_PUBLISHABLE_KEY;

/**
 * Shares the Clerk publishable key with the sign-in controls.
 * Clerk scripts load only after the visitor clicks Sign in or interacts with
 * the page. Without keys the app shows no sign-in controls.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <ClerkGate publishableKey={publishableKey || null}>
      {children}
    </ClerkGate>
  );
}
