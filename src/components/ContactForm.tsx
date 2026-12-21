"use client";

import { useState, type FormEvent } from "react";

import { useI18n } from "@/lib/i18n/provider";
import { turnstileHeaders } from "@/lib/turnstile/client";

type Status = "idle" | "sending" | "sent" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Contact form that sends a message to the SayThi inbox. */
export function ContactForm() {
  const { lang, t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (!cleanName) {
      setStatus("error");
      setErrorMessage(t("contact.nameRequired"));
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setStatus("error");
      setErrorMessage(t("report.emailInvalid"));
      return;
    }
    if (cleanMessage.length < 5) {
      setStatus("error");
      setErrorMessage(t("contact.messageRequired"));
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const bot = await turnstileHeaders("contact");
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...bot },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          lang,
        }),
      });
      if (response.ok) {
        setStatus("sent");
        setName("");
        setEmail("");
        setMessage("");
        return;
      }
      let messageText = "";
      try {
        const data = (await response.json()) as { code?: string };
        if (data.code === "bot_check_failed") messageText = t("error.botCheck");
        else if (data.code === "rate_limited") messageText = t("contact.tooMany");
        else if (data.code === "email_unavailable") messageText = t("report.emailUnavailable");
        else if (data.code === "name_invalid") messageText = t("contact.nameRequired");
        else if (data.code === "email_invalid") messageText = t("report.emailInvalid");
        else if (data.code === "message_invalid") messageText = t("contact.messageRequired");
      } catch {
        messageText = "";
      }
      setErrorMessage(messageText || t("contact.failed"));
      setStatus("error");
    } catch {
      setStatus("error");
      setErrorMessage(t("contact.failed"));
    }
  };

  const inputClass =
    "w-full rounded-2xl border-0 bg-paper px-4 py-3 text-base text-ink ring-1 ring-line outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent";

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="not-prose mt-6 space-y-4" noValidate>
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("contact.nameLabel")}
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={100}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (status !== "sending") setStatus("idle");
          }}
          placeholder={t("contact.namePlaceholder")}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("contact.emailLabel")}
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "sending") setStatus("idle");
          }}
          placeholder={t("report.emailPlaceholder")}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("contact.messageLabel")}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (status !== "sending") setStatus("idle");
          }}
          placeholder={t("contact.messagePlaceholder")}
          className={`${inputClass} resize-y`}
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? t("contact.sending") : t("contact.send")}
      </button>
      {status === "sent" ? (
        <p role="status" className="text-sm font-medium text-accent">
          {t("contact.sent")}
        </p>
      ) : null}
      {status === "error" && errorMessage ? (
        <p role="alert" className="text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
