"use client";

import { useState, type ReactElement } from "react";
import { Trash2 } from "lucide-react";

import { clientIdHeaders } from "@/lib/client-id";
import { useI18n } from "@/lib/i18n/provider";
import { turnstileHeaders } from "@/lib/turnstile/client";

type DeleteState = "idle" | "working" | "done" | "error";

const STORAGE_PREFIX = "saythi:v1:";

function clearBrowserStorage(): void {
  try {
    for (const store of [window.localStorage, window.sessionStorage]) {
      const keys: string[] = [];
      for (let index = 0; index < store.length; index += 1) {
        const key = store.key(index);
        if (key && key.startsWith(STORAGE_PREFIX)) keys.push(key);
      }
      for (const key of keys) store.removeItem(key);
    }
  } catch {
    // Storage can be blocked; nothing else to clear.
  }
}

/** Button that deletes the saved tests and teacher data for this browser. */
export function DeleteDataCard(): ReactElement {
  const { t } = useI18n();
  const [state, setState] = useState<DeleteState>("idle");

  const remove = async () => {
    if (!window.confirm(t("legal.deleteConfirm"))) return;
    setState("working");
    try {
      const bot = await turnstileHeaders("delete_data");
      const response = await fetch("/api/delete-my-data", {
        method: "POST",
        headers: { ...bot, ...clientIdHeaders() },
      });
      if (!response.ok) throw new Error("delete_failed");
      clearBrowserStorage();
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="not-prose rounded-[1.5rem] bg-cream p-5 ring-1 ring-line">
      <p className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
        {t("legal.deleteTitle")}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink/75">
        {t("legal.deleteBody")}
      </p>
      {state === "done" ? (
        <p role="status" className="mt-3 text-sm font-semibold text-ink">
          {t("legal.deleteDone")}
        </p>
      ) : (
        <>
          {state === "error" ? (
            <p role="alert" className="mt-3 text-sm font-semibold text-accent">
              {t("legal.deleteFailed")}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void remove()}
            disabled={state === "working"}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 disabled:opacity-60"
          >
            <Trash2 size={15} aria-hidden />
            {state === "working"
              ? t("legal.deleteWorking")
              : t("legal.deleteButton")}
          </button>
        </>
      )}
    </div>
  );
}
