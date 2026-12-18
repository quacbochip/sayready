/** Shared type guards and text helpers for AI assessment modules. */

/** Returns true when the value is a plain object. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Returns a trimmed string for string values and an empty string otherwise. */
export function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Truncates text to a maximum length, adding an ellipsis when needed. */
export function limitText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}
