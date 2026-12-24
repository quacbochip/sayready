import type { AudioKind } from "@/lib/question-audio";

interface SignedAudioLink {
  url: string;
  /** Time when the link stops working, in milliseconds. */
  expiresAt: number;
}

// Keep a link only while it still has this much time left. This leaves room
// for the request to start and finish after the user taps play.
const REFRESH_MARGIN_MS = 30_000;
const MAX_CACHED_LINKS = 200;

const links = new Map<string, SignedAudioLink>();
const inflight = new Map<string, Promise<string | null>>();

function cacheKey(kind: AudioKind, key: string): string {
  return `${kind}/${key}`;
}

function pruneExpiredLinks(now: number): void {
  for (const [id, link] of links) {
    if (link.expiresAt - now <= REFRESH_MARGIN_MS) links.delete(id);
  }
}

/** Returns a cached signed link when it is still valid for at least 30 seconds. */
export function cachedSignedAudioUrl(
  kind: AudioKind,
  key: string,
): string | null {
  const link = links.get(cacheKey(kind, key));
  if (!link) return null;
  if (link.expiresAt - Date.now() <= REFRESH_MARGIN_MS) return null;
  return link.url;
}

/**
 * Asks the server for a fresh short-lived signed link to one MP3 file.
 * Returns null on any failure, so the caller can use browser speech.
 */
export function fetchSignedAudioUrl(
  kind: AudioKind,
  key: string,
): Promise<string | null> {
  const cached = cachedSignedAudioUrl(kind, key);
  if (cached) return Promise.resolve(cached);
  const id = cacheKey(kind, key);
  const pending = inflight.get(id);
  if (pending) return pending;

  const request = fetch(
    `/api/audio/sign?kind=${encodeURIComponent(kind)}&key=${encodeURIComponent(key)}`,
    { cache: "no-store" },
  )
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json().catch(() => null)) as {
        url?: unknown;
        expiresAt?: unknown;
      } | null;
      if (
        !data ||
        typeof data.url !== "string" ||
        !data.url.startsWith("/api/audio/") ||
        typeof data.expiresAt !== "number"
      ) {
        return null;
      }
      const expiresAtMs = data.expiresAt * 1000;
      if (links.size >= MAX_CACHED_LINKS) pruneExpiredLinks(Date.now());
      links.set(id, { url: data.url, expiresAt: expiresAtMs });
      return data.url;
    })
    .catch(() => null)
    .finally(() => {
      inflight.delete(id);
    });

  inflight.set(id, request);
  return request;
}
