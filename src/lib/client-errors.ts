import { captureEvent } from "./analytics";

type ErrorContext = Record<string, string | number | boolean | null | undefined>;
type ErrorSink = (error: unknown, context: ErrorContext) => void;

let sessionId = "";
let sink: ErrorSink | null = null;

/** Remembers the current test session id for error reports. */
export function setErrorSessionId(value: string): void {
  sessionId = value;
}

/** Returns the current test session id, or an empty string. */
export function getErrorSessionId(): string {
  return sessionId;
}

/** Lets the lazily loaded error reporter receive client errors. */
export function setClientErrorSink(next: ErrorSink | null): void {
  sink = next;
}

/**
 * Logs a client error with the session id.
 * Never sends audio or transcript text. Use short area labels only.
 */
export function logClientError(error: unknown, context: ErrorContext = {}): void {
  const name = error instanceof Error ? error.name : "UnknownError";
  const message = (error instanceof Error ? error.message : String(error)).slice(0, 200);
  const safeContext: ErrorContext = { ...context, sessionId: sessionId || null };
  try {
    captureEvent("client_error", {
      area: typeof context.area === "string" ? context.area : "client",
      errorName: name,
      sessionId: sessionId || null,
    });
  } catch {
    // Logging must never break the test.
  }
  if (!sink) return;
  try {
    const safeError =
      error instanceof Error ? new Error(`${name}: ${message}`) : new Error("ClientError");
    safeError.name = name;
    sink(safeError, safeContext);
  } catch {
    // Logging must never break the test.
  }
}
