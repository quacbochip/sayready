import { NextResponse } from "next/server";

import { isEmailConfigured, sendReportEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import { clientIdentifier, consumeLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile/server";
import type { Report } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAILY_EMAIL_LIMIT = 5;

function isReport(value: unknown): value is Report {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<Report>;
  return (
    typeof report.overall === "number" &&
    Number.isFinite(report.overall) &&
    typeof report.cefr === "string" &&
    typeof report.levelLabel === "string" &&
    typeof report.summary === "string" &&
    Array.isArray(report.criteria) &&
    report.criteria.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.label === "string" &&
        typeof item.summary === "string" &&
        (item.band === null || typeof item.band === "number"),
    ) &&
    Array.isArray(report.strengths) &&
    report.strengths.every((item) => typeof item === "string") &&
    Array.isArray(report.tips) &&
    report.tips.every(
      (tip) =>
        tip &&
        typeof tip === "object" &&
        typeof tip.title === "string" &&
        typeof tip.detail === "string" &&
        typeof tip.drill === "string",
    ) &&
    Array.isArray(report.answers) &&
    report.answers.every(
      (answer) =>
        answer &&
        typeof answer === "object" &&
        typeof answer.band === "number" &&
        typeof answer.note === "string",
    )
  );
}

/** Handles POST /api/email-report and sends the report to the given address. */
export async function POST(request: Request): Promise<NextResponse> {
  const bot = await verifyTurnstile(request);
  if (!bot.ok) {
    return NextResponse.json(
      { error: "Bot check failed. Please reload the page and try again.", code: "bot_check_failed" },
      { status: 403 },
    );
  }
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "Email delivery is not set up yet.", code: "email_unavailable" },
      { status: 503 },
    );
  }

  const usage = await consumeLimit(
    "email-daily",
    clientIdentifier(request),
    DAILY_EMAIL_LIMIT,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      { error: "Too many email requests today. Please try again tomorrow." },
      { status: 429 },
    );
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (raw.length > 300_000) {
    return NextResponse.json({ error: "Report is too large." }, { status: 413 });
  }

  let body: { email?: unknown; lang?: unknown; report?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address.", code: "email_invalid" },
      { status: 400 },
    );
  }
  if (!isReport(body.report)) {
    return NextResponse.json({ error: "Invalid report." }, { status: 400 });
  }
  const lang = body.lang === "vi" ? "vi" : "en";

  const result = await sendReportEmail({ to: email, lang, report: body.report });
  if (!result.ok) {
    captureServerError(new Error("Report email failed"), {
      route: "/api/email-report",
      code: result.code,
    });
    return NextResponse.json(
      {
        error: "We could not send the email. Please try again.",
        code: result.code,
      },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
