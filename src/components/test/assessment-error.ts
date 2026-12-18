/** Converts a failed scoring request into a message the candidate can act on. */
export function gradingErrorMessage(error: unknown): string {
  const isAbort = error instanceof DOMException && error.name === "AbortError";
  const rawMessage = error instanceof Error ? error.message : "";
  const isNetworkError = /fetch|network|load failed|aborted/i.test(rawMessage);
  if (isAbort || isNetworkError) {
    return "We could not reach the scoring service. Check your connection and try again.";
  }
  return rawMessage || "We could not score your test. Please try again.";
}
