/** Converts a failed scoring request into a localized message the candidate can act on. */
export function gradingErrorMessage(
  error: unknown,
  t: (key: string) => string,
): string {
  const isAbort = error instanceof DOMException && error.name === "AbortError";
  const rawMessage = error instanceof Error ? error.message : "";
  const isNetworkError = /fetch|network|load failed|aborted/i.test(rawMessage);
  if (isAbort || isNetworkError) {
    return t("grading.network");
  }
  return rawMessage || t("error.scoreGeneric");
}
