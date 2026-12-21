"use client";

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n/provider";
import { turnstileHeaders } from "@/lib/turnstile/client";
import type { Report } from "@/lib/types";

type Status = "idle" | "sending" | "sent" | "error";

/** Lets the user send the finished report to their own email through Resend. */
export function EmailReportCard({ report }: { report: Report }) {
  const { lang, t } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus("error");
      setErrorMessage(t("report.emailInvalid"));
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const bot = await turnstileHeaders("email_report");
      const response = await fetch("/api/email-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...bot },
        body: JSON.stringify({ email: clean, lang, report }),
      });
      if (response.ok) {
        setStatus("sent");
        captureEvent("report_emailed", { lang, mode: report.mode });
        return;
      }
      if (response.status === 503) {
        setErrorMessage(t("report.emailUnavailable"));
      } else if (response.status === 403) {
        setErrorMessage(t("error.botCheck"));
      } else {
        let message = "";
        try {
          const data = (await response.json()) as { code?: string };
          if (data.code === "email_invalid") message = t("report.emailInvalid");
        } catch {
          message = "";
        }
        setErrorMessage(message || t("report.emailFailed"));
      }
      setStatus("error");
    } catch {
      setStatus("error");
      setErrorMessage(t("report.emailFailed"));
    }
  };

  return (
    <section className="no-print mt-4 rounded-[1.75rem] bg-cream/60 p-6 ring-1 ring-line sm:p-7">
      <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
        <Mail size={18} className="text-accent" aria-hidden />
        {t("report.emailTitle")}
      </p>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/70">
        {t("report.emailBody")}
      </p>
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="mt-4 flex flex-col gap-2.5 sm:flex-row"
      >
        <label className="sr-only" htmlFor="report-email-input">
          {t("report.emailPlaceholder")}
        </label>
        <input
          id="report-email-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "sending") setStatus("idle");
          }}
          placeholder={t("report.emailPlaceholder")}
          className="w-full flex-1 rounded-full border-0 bg-paper px-4 py-3 text-base text-ink ring-1 ring-line outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent sm:max-w-sm"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? t("report.emailSending") : t("report.emailSend")}
        </button>
      </form>
      {status === "sent" ? (
        <p role="status" className="mt-3 text-sm font-medium text-accent">
          {t("report.emailSent")}
        </p>
      ) : null}
      {status === "error" && errorMessage ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
