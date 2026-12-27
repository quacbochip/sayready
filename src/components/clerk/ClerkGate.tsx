"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ClerkGateValue = {
  publishableKey: string | null;
  active: boolean;
  activate: () => void;
};

const ClerkGateContext = createContext<ClerkGateValue>({
  publishableKey: null,
  active: false,
  activate: () => {},
});

/** True when the event target is a Sign in button that handles Clerk itself. */
function isSignInTrigger(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest("[data-clerk-trigger]") !== null
  );
}

/**
 * Keeps Clerk off the page until the visitor clicks Sign in or starts
 * interacting with the page. Clerk then loads once for the visit.
 */
export function ClerkGate({
  publishableKey,
  children,
}: {
  publishableKey: string | null;
  children: ReactNode;
}) {
  const [active, setActive] = useState(false);
  const activate = useCallback(() => setActive(true), []);

  useEffect(() => {
    if (!publishableKey || active) return;
    const onInteraction = (event: Event) => {
      // Sign in buttons activate Clerk in their click handler so their click
      // is not lost when the button changes.
      if (!isSignInTrigger(event.target)) activate();
    };
    window.addEventListener("pointerdown", onInteraction, { passive: true });
    window.addEventListener("touchstart", onInteraction, { passive: true });
    window.addEventListener("keydown", onInteraction, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onInteraction);
      window.removeEventListener("touchstart", onInteraction);
      window.removeEventListener("keydown", onInteraction);
    };
  }, [publishableKey, active, activate]);

  const value = useMemo(
    () => ({ publishableKey, active, activate }),
    [publishableKey, active, activate],
  );

  return (
    <ClerkGateContext.Provider value={value}>
      {children}
    </ClerkGateContext.Provider>
  );
}

/** Tells sign-in controls whether Clerk is configured and may load now. */
export function useClerkGate(): ClerkGateValue {
  return useContext(ClerkGateContext);
}
