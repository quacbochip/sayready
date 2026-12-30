const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TOKEN_TIMEOUT_MS = 15_000;

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  execute(widgetId: string, options?: Record<string, unknown>): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

/** Returns true when a Turnstile site key is set at build time. */
export function isTurnstileEnabled(): boolean {
  return SITE_KEY.length > 0;
}

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        "script[data-turnstile]",
      );
      const script = existing ?? document.createElement("script");
      if (!existing) {
        script.src = SCRIPT_URL;
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = "1";
        script.onerror = () => {
          scriptPromise = null;
          reject(new Error("Turnstile script failed to load."));
        };
        document.head.appendChild(script);
      }
      script.addEventListener("load", () => resolve(), { once: true });
      if (window.turnstile) resolve();
    });
  }
  return scriptPromise;
}

/**
 * Gets one invisible Turnstile token for an API action.
 * Returns an empty string when protection is off or the token cannot be
 * made. The server then decides whether to accept the request.
 */
export async function getTurnstileToken(action: string): Promise<string> {
  if (!SITE_KEY || typeof window === "undefined") return "";
  try {
    await loadTurnstileScript();
    const api = window.turnstile;
    if (!api) return "";
    return await new Promise<string>((resolve) => {
      // Keep the widget inside the viewport. Turnstile does not finish a
      // widget that sits off-screen, and interaction-only keeps it hidden
      // unless Cloudflare needs the user to interact.
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.right = "12px";
      container.style.bottom = "12px";
      container.style.zIndex = "80";
      document.body.appendChild(container);
      let widgetId = "";
      let done = false;
      const finish = (token: string) => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        try {
          if (widgetId) api.remove(widgetId);
        } catch {
          // The widget may already be gone.
        }
        container.remove();
        resolve(token);
      };
      const timer = window.setTimeout(() => finish(""), TOKEN_TIMEOUT_MS);
      widgetId = api.render(container, {
        sitekey: SITE_KEY,
        action,
        execution: "execute",
        appearance: "interaction-only",
        callback: (token: string) => finish(token),
        "error-callback": () => finish(""),
        "timeout-callback": () => finish(""),
      });
      api.execute(widgetId, { action });
    });
  } catch {
    return "";
  }
}

/** Returns the header object to add to a fetch call for an API action. */
export async function turnstileHeaders(
  action: string,
): Promise<Record<string, string>> {
  const token = await getTurnstileToken(action);
  return token ? { "x-turnstile-token": token } : {};
}
