"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { GraduationCap } from "lucide-react";

import { captureEvent } from "@/lib/analytics";
import { clientIdHeaders } from "@/lib/client-id";
import { useI18n } from "@/lib/i18n/provider";
import {
  hasTeacherRequest,
  markTeacherRequest,
  teacherAudioForQuestions,
} from "@/lib/teacher-audio-client";
import { EMAIL_PATTERN } from "@/lib/teacher/validation";
import { turnstileHeaders } from "@/lib/turnstile/client";
import type { AnswerRecord, Report } from "@/lib/types";

type Status = "idle" | "sending" | "sent" | "error";

function subscribeToNothing(): () => void {
  return () => {};
}

function getClientSnapshot(): boolean {
  return true;
}

function getServerSnapshot(): boolean {
  return false;
}

const CARD =
  "no-print mt-4 rounded-[1.75rem] bg-cream/60 p-6 ring-1 ring-line sm:p-7";

/**
 * Lets the student send a scored test to a real teacher. The voice files were
 * saved during the test only when the student ticked the teacher option.
 */
export function TeacherReviewCard({
  report,
  answers,
}: {
  report: Report;
  answers: AnswerRecord[];
}) {
  const { lang, t } = useI18n();
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot,
  );
  const questionKey = answers.map((answer) => answer.questionId).join(",");
  const audioRefs = useMemo(
    () =>
      isClient
        ? teacherAudioForQuestions(questionKey ? questionKey.split(",") : [])
        : [],
    [isClient, questionKey],
  );
  const alreadyRequested = isClient ? hasTeacherRequest(report.id) : false;
  const [sentNow, setSentNow] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isClient) return null;

  if (alreadyRequested || sentNow) {
    return (
      <section className={CARD}>
        <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
          <GraduationCap size={18} className="text-accent" aria-hidden />
          {t("report.teacherTitle")}
        </p>
        <p role="status" className="mt-2 text-sm font-medium text-accent">
          {t("report.teacherSent")}
        </p>
      </section>
    );
  }

  if (audioRefs.length === 0) {
    return (
      <section className={CARD}>
        <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
          <GraduationCap size={18} className="text-accent" aria-hidden />
          {t("report.teacherTitle")}
        </p>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/70">
          {t("report.teacherNoAudio")}
        </p>
      </section>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = email.trim();
    if (!EMAIL_PATTERN.test(clean)) {
      setStatus("error");
      setErrorMessage(t("report.emailInvalid"));
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMessage(t("report.teacherNeedConsent"));
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const bot = await turnstileHeaders("teacher_request");
      const response = await fetch("/api/teacher/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...bot,
          ...clientIdHeaders(),
        },
        body: JSON.stringify({
          email: clean,
          lang,
          consent: true,
          report,
          answers,
          audio: audioRefs,
        }),
      });
      if (response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          id?: unknown;
        };
        markTeacherRequest(
          report.id,
          typeof data.id === "string" ? data.id : "",
        );
        setSentNow(true);
        setStatus("sent");
        captureEvent("teacher_review_requested", { mode: report.mode });
        return;
      }
      setStatus("error");
      if (response.status === 429) {
        setErrorMessage(t("report.teacherRateLimited"));
      } else if (response.status === 503) {
        setErrorMessage(t("report.teacherUnavailable"));
      } else if (response.status === 403) {
        setErrorMessage(t("error.botCheck"));
      } else {
        setErrorMessage(t("report.teacherFailed"));
      }
    } catch {
      setStatus("error");
      setErrorMessage(t("report.teacherFailed"));
    }
  };

  return (
    <section className={CARD}>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
        {t("report.teacherEyebrow")}
      </p>
      <p className="mt-1 flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.015em] text-ink">
        <GraduationCap size={18} className="text-accent" aria-hidden />
        {t("report.teacherTitle")}
      </p>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/70">
        {t("report.teacherBody", { count: audioRefs.length })}
      </p>
      <form onSubmit={(event) => void handleSubmit(event)} className="mt-4">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label className="sr-only" htmlFor="teacher-email-input">
            {t("report.emailPlaceholder")}
          </label>
          <input
            id="teacher-email-input"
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
            disabled={status === "sending" || !consent}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "sending"
              ? t("report.teacherSending")
              : t("report.teacherSend")}
          </button>
        </div>
        <label className="mt-3 flex items-start gap-2.5 text-xs leading-relaxed text-ink/75">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              if (status !== "sending") setStatus("idle");
            }}
            className="mt-0.5 h-4 w-4 shrink-0 accent-ink"
          />
          <span>{t("report.teacherConsent")}</span>
        </label>
      </form>
      {status === "error" && errorMessage ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
