const VISIT_SESSION_KEY = "saythi:v1:visit-counted";

let pendingVisit: Promise<void> | null = null;

/**
 * Saves one site visit per browser session. Later page loads in the same tab
 * session skip the request. Concurrent callers share one request.
 */
export async function recordSessionVisit(): Promise<void> {
  if (pendingVisit) return pendingVisit;
  try {
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY) === "1") return;
    window.sessionStorage.setItem(VISIT_SESSION_KEY, "1");
  } catch {
    // Storage blocked: count this page load.
  }
  pendingVisit = (async () => {
    try {
      const response = await fetch("/api/visits", { method: "POST" });
      if (!response.ok) throw new Error("visit_failed");
    } catch {
      try {
        window.sessionStorage.removeItem(VISIT_SESSION_KEY);
      } catch {
        // Storage blocked: nothing to clear.
      }
    } finally {
      pendingVisit = null;
    }
  })();
  return pendingVisit;
}
