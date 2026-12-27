/**
 * Small store that shares the Clerk sign-in state between the header controls
 * (which own the single ClerkProvider on a page) and other sign-in buttons,
 * such as the save prompt on the report page.
 */

export type ClerkStatus = { loaded: boolean; signedIn: boolean };

const SIGNED_OUT: ClerkStatus = { loaded: false, signedIn: false };

let status: ClerkStatus = SIGNED_OUT;
let openSignInFn: (() => void) | null = null;
let signInPending = false;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function flushSignIn(): void {
  if (!signInPending || !status.loaded) return;
  if (status.signedIn) {
    signInPending = false;
    return;
  }
  if (!openSignInFn) return;
  signInPending = false;
  openSignInFn();
}

/** Subscribes to Clerk sign-in state changes. */
export function subscribeClerk(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Current Clerk sign-in state. Same object until the state changes. */
export function getClerkStatus(): ClerkStatus {
  return status;
}

/** Server snapshot: Clerk never loads on the server. */
export function getServerClerkStatus(): ClerkStatus {
  return SIGNED_OUT;
}

/** Publishes the Clerk state from the mounted Clerk controls. */
export function setClerkStatus(next: ClerkStatus): void {
  if (next.loaded === status.loaded && next.signedIn === status.signedIn) {
    return;
  }
  status = next;
  emit();
  flushSignIn();
}

/** Registers the function that opens the Clerk sign-in dialog. */
export function registerOpenSignIn(fn: (() => void) | null): void {
  openSignInFn = fn;
  flushSignIn();
}

/** Opens the Clerk sign-in dialog. Waits for Clerk to load when needed. */
export function requestSignIn(): void {
  signInPending = true;
  flushSignIn();
}
