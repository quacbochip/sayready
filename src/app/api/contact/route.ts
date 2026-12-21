import { NextResponse } from "next/server";

import { isEmailConfigured, sendContactEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import { clientIdentifier, consumeLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAILY_CONTACT_LIMIT = 5;
const MAX_NAME = 100;
const MAX_MESSAGE = 5000;

/** Handles POST /api/contact and sends the message to the SayThi inbox. */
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
      { error: "Contact form is not set up yet.", code: "email_unavailable" },
      { status: 503 },
    );
  }

  const usage = await consumeLimit(
    "contact-daily",
    clientIdentifier(request),
    DAILY_CONTACT_LIMIT,
  );
  if (!usage.allowed) {
    return NextResponse.json(
      { error: "Too many messages today. Please try again tomorrow.", code: "rate_limited" },
      { status: 429 },
    );
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (raw.length > 30_000) {
    return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  }

  let body: { name?: unknown; email?: unknown; message?: unknown; lang?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!name || name.length > MAX_NAME) {
    return NextResponse.json(
      { error: "Enter your name.", code: "name_invalid" },
      { status: 400 },
    );
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address.", code: "email_invalid" },
      { status: 400 },
    );
  }
  if (message.length < 5 || message.length > MAX_MESSAGE) {
    return NextResponse.json(
      { error: "Enter a message.", code: "message_invalid" },
      { status: 400 },
    );
  }
  const lang = body.lang === "vi" ? "vi" : "en";

  const result = await sendContactEmail({ name, email, message, lang });
  if (!result.ok) {
    captureServerError(new Error("Contact email failed"), {
      route: "/api/contact",
      code: result.code,
    });
    return NextResponse.json(
      {
        error: "We could not send your message. Please try again.",
        code: result.code,
      },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
