const CLIENT_ID_KEY = "saythi:v1:client-id";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True when a value looks like a random browser id (UUID). */
export function isClientId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function makeClientId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Returns a random id kept in this browser's local storage.
 * It links saved tests to this browser for the history page.
 * Returns an empty string when storage is blocked.
 */
export function getClientId(): string {
  if (typeof window === "undefined") return "";
  try {
    const current = window.localStorage.getItem(CLIENT_ID_KEY);
    if (current && isClientId(current)) return current.toLowerCase();
    const next = makeClientId();
    window.localStorage.setItem(CLIENT_ID_KEY, next);
    return next;
  } catch {
    return "";
  }
}

/** Returns the header that links an assessment request to this browser. */
export function clientIdHeaders(): Record<string, string> {
  const id = getClientId();
  return id ? { "x-saythi-client": id } : {};
}
