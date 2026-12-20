import { recordProgress } from "./progress-store";
import type { StoredReport } from "./types";

const LAST_KEY = "sayready:v1:last-report";
const REPORT_EVENT = "sayready:report-changed";

let cachedRaw: string | null = null;
let cachedSnapshot: StoredReport | null = null;
let cacheReady = false;

function readSnapshot(): StoredReport | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
  if (cacheReady && raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  cacheReady = true;
  if (!raw) {
    cachedSnapshot = null;
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as StoredReport;
    cachedSnapshot =
      parsed?.report && Array.isArray(parsed.answers) ? parsed : null;
  } catch {
    cachedSnapshot = null;
  }
  return cachedSnapshot;
}

export function getStoredReportSnapshot(): StoredReport | null {
  return readSnapshot();
}

export function getServerReportSnapshot(): StoredReport | null {
  return null;
}

export function subscribeStoredReport(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LAST_KEY) {
      cacheReady = false;
      onStoreChange();
    }
  };
  const onLocalChange = () => {
    cacheReady = false;
    onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(REPORT_EVENT, onLocalChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(REPORT_EVENT, onLocalChange);
  };
}

function notifyChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(REPORT_EVENT));
  }
}

export function saveStoredReport(payload: StoredReport): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(LAST_KEY, JSON.stringify(payload));
    cacheReady = false;
    notifyChange();
    recordProgress(payload.report);
    return true;
  } catch {
    return false;
  }
}
