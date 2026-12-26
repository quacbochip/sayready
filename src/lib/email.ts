import "server-only";

import { Resend } from "resend";

import { CONTACT_EMAIL } from "@/lib/legal";
import { formatBand } from "@/lib/report-utils";
import type { Report } from "@/lib/types";

export type EmailFailureCode =
  | "email_sender_domain_unverified"
  | "email_recipient_not_allowed"
  | "email_key_invalid"
  | "email_send_failed";

/** Maps a Resend error message to a short cause code. */
function failureCodeFor(message: string): EmailFailureCode {
  const lower = message.toLowerCase();
  if (lower.includes("only send testing emails")) {
    return "email_recipient_not_allowed";
  }
  if (lower.includes("not verified") || lower.includes("domain mismatch")) {
    return "email_sender_domain_unverified";
  }
  if (lower.includes("api key") || lower.includes("not active")) {
    return "email_key_invalid";
  }
  return "email_send_failed";
}

/** Logs which domains are verified in this Resend account. */
async function logResendDomains(
  resend: Resend,
  senderDomain: string,
): Promise<void> {
  try {
    const { data, error } = await resend.domains.list();
    if (error || !data) {
      console.error(
        "Resend domain list failed:",
        error?.message ?? "No data",
      );
      return;
    }
    const domains = data.data.map((item) => `${item.name}=${item.status}`);
    console.error(
      `Resend domains: ${domains.join(", ") || "none"}; sender domain: ${senderDomain}`,
    );
  } catch (error) {
    console.error(
      "Resend domain list threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
  }
}

/** Returns true when Resend is configured with an API key. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function reportLines(report: Report, lang: "vi" | "en"): string[] {
  const lines: string[] = [];
  const vi = lang === "vi";
  lines.push(
    vi
      ? `Điểm tổng ước lượng: ${formatBand(report.overall)} · ${report.cefr} · ${report.levelLabel}`
      : `Estimated overall band: ${formatBand(report.overall)} · ${report.cefr} · ${report.levelLabel}`,
  );
  lines.push("");
  if (report.summary) lines.push(report.summary, "");
  lines.push(vi ? "Điểm từng tiêu chí:" : "Criterion scores:");
  for (const criterion of report.criteria) {
    lines.push(
      `- ${criterion.label}: ${criterion.band === null ? (vi ? "Chưa chấm" : "Not assessed") : formatBand(criterion.band)}${criterion.summary ? ` — ${criterion.summary}` : ""}`,
    );
  }
  if (report.strengths.length > 0) {
    lines.push("", vi ? "Điểm mạnh:" : "Strengths:");
    for (const strength of report.strengths) lines.push(`- ${strength}`);
  }
  if (report.tips.length > 0) {
    lines.push("", vi ? "3 việc cần làm tiếp theo:" : "Three next steps:");
    report.tips.forEach((tip, index) => {
      lines.push(`${index + 1}. ${tip.title}`);
      if (tip.detail) lines.push(`   ${tip.detail}`);
      if (tip.drill) lines.push(`   ${vi ? "Bài tập" : "Drill"}: ${tip.drill}`);
    });
  }
  if (report.answers.length > 0) {
    lines.push("", vi ? "Nhận xét từng câu:" : "Answer notes:");
    for (const answer of report.answers) {
      lines.push(`- Band ${formatBand(answer.band)}: ${answer.note}`);
    }
  }
  lines.push(
    "",
    vi
      ? "Đây là ước lượng luyện tập từ SayThi, không phải kết quả IELTS chính thức."
      : "This is a practice estimate from SayThi, not an official IELTS result.",
  );
  return lines;
}

/** Sends the report to the given address through Resend. */
export async function sendReportEmail({
  to,
  lang,
  report,
}: {
  to: string;
  lang: "vi" | "en";
  report: Report;
}): Promise<
  { ok: true; id: string | null } | { ok: false; code: EmailFailureCode }
> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false, code: "email_key_invalid" };

  const vi = lang === "vi";
  const band = formatBand(report.overall);
  const subject = vi
    ? `Báo cáo SayThi của bạn — Band ${band}`
    : `Your SayThi report — Band ${band}`;
  const lines = reportLines(report, lang);
  const text = lines.join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2933;max-width:640px">${lines
    .map((line) => {
      const safe = escapeHtml(line);
      if (!line) return "<br>";
      if (line.startsWith("- ")) return `<div>• ${safe.slice(2)}</div>`;
      return `<div>${safe}</div>`;
    })
    .join("")}</div>`;

  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL)
    ? CONTACT_EMAIL
    : undefined;

  const sender =
    process.env.RESEND_FROM?.trim() || "SayThi <onboarding@resend.dev>";
  const senderDomain = sender.match(/@([^>\s]+)/)?.[1] ?? "unknown";
  const resend = new Resend(apiKey);

  try {
    const { data, error } = await resend.emails.send({
      from: sender,
      to: [to],
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) {
      console.error(
        `Resend report email failed: ${error.message} (name=${error.name}, status=${error.statusCode ?? "none"}, from=${sender}, toDomain=${to.split("@")[1] ?? "unknown"})`,
      );
      await logResendDomains(resend, senderDomain);
      return { ok: false, code: failureCodeFor(error.message) };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    console.error(
      "Resend report email threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return { ok: false, code: "email_send_failed" };
  }
}

/** Inbox that receives messages from the contact form. */
export const CONTACT_INBOX = "saythi@vizy-ai.com";

const TEACHER_CRITERIA_LABELS: [string, string][] = [
  ["fluency", "Fluency & coherence"],
  ["vocabulary", "Lexical resource"],
  ["grammar", "Grammatical range & accuracy"],
  ["pronunciation", "Pronunciation"],
];

/** Sends the teacher's band scores and feedback to the student. */
export async function sendTeacherResultEmail({
  to,
  lang,
  testTitle,
  score,
}: {
  to: string;
  lang: "vi" | "en";
  testTitle: string | null;
  score: {
    overall: number;
    criteria: Record<string, number>;
    feedback: string;
    teacherName?: string;
  };
}): Promise<
  { ok: true; id: string | null } | { ok: false; code: EmailFailureCode }
> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false, code: "email_key_invalid" };

  const vi = lang === "vi";
  const band = formatBand(score.overall);
  const subject = vi
    ? `Điểm giáo viên SayThi của bạn — Band ${band}`
    : `Your SayThi teacher score — Band ${band}`;
  const lines: string[] = [];
  lines.push(vi ? "Chào bạn," : "Hi,");
  lines.push("");
  lines.push(
    vi
      ? "Một giáo viên tiếng Anh thật đã chấm bài thi nói SayThi của bạn."
      : "A real English teacher has scored your SayThi speaking test.",
  );
  if (testTitle) {
    lines.push(vi ? `Bài thi: ${testTitle}` : `Test: ${testTitle}`);
  }
  lines.push("", vi ? `Điểm tổng: Band ${band}` : `Overall band: ${band}`);
  lines.push(vi ? "Điểm từng tiêu chí:" : "Criterion scores:");
  for (const [key, label] of TEACHER_CRITERIA_LABELS) {
    const value = score.criteria[key];
    lines.push(`- ${label}: ${typeof value === "number" ? formatBand(value) : "—"}`);
  }
  lines.push("", vi ? "Nhận xét của giáo viên:" : "Teacher's feedback:");
  lines.push(score.feedback);
  if (score.teacherName) {
    lines.push("", vi ? `Giáo viên chấm: ${score.teacherName}` : `Scored by: ${score.teacherName}`);
  }
  lines.push(
    "",
    vi
      ? "Đây là điểm luyện tập, không phải kết quả IELTS chính thức."
      : "This is a practice score, not an official IELTS result.",
  );
  lines.push(
    vi
      ? "Bản ghi giọng nói của bạn được giữ tối đa 30 ngày rồi xóa."
      : "Your voice recordings are kept for up to 30 days and then deleted.",
  );
  const text = lines.join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2933;max-width:640px">${lines
    .map((line) => {
      const safe = escapeHtml(line);
      if (!line) return "<br>";
      if (line.startsWith("- ")) return `<div>• ${safe.slice(2)}</div>`;
      return `<div>${safe}</div>`;
    })
    .join("")}</div>`;

  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL)
    ? CONTACT_EMAIL
    : undefined;
  const sender =
    process.env.RESEND_FROM?.trim() || "SayThi <onboarding@resend.dev>";
  const senderDomain = sender.match(/@([^>\s]+)/)?.[1] ?? "unknown";
  const resend = new Resend(apiKey);

  try {
    const { data, error } = await resend.emails.send({
      from: sender,
      to: [to],
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) {
      console.error(
        `Resend teacher email failed: ${error.message} (name=${error.name}, status=${error.statusCode ?? "none"}, from=${sender}, toDomain=${to.split("@")[1] ?? "unknown"})`,
      );
      await logResendDomains(resend, senderDomain);
      return { ok: false, code: failureCodeFor(error.message) };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    console.error(
      "Resend teacher email threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return { ok: false, code: "email_send_failed" };
  }
}

/**
 * Sends one internal scoring alert (failures or slow scoring) to ALERT_EMAIL.
 * Falls back to the contact inbox. Returns true when Resend accepted it.
 */
export async function sendScoringAlertEmail({
  subject,
  lines,
}: {
  subject: string;
  lines: string[];
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const sender =
    process.env.RESEND_FROM?.trim() || "SayThi <onboarding@resend.dev>";
  const to = process.env.ALERT_EMAIL?.trim() || CONTACT_INBOX;
  const text = lines.join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2933;max-width:640px">${lines
    .map((line) => `<div>${escapeHtml(line)}</div>`)
    .join("")}</div>`;
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: sender,
      to: [to],
      subject,
      text,
      html,
    });
    if (error) {
      console.error(
        `Resend scoring alert failed: ${error.message} (name=${error.name})`,
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      "Resend scoring alert threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return false;
  }
}

/** Sends one contact form message to the SayThi inbox through Resend. */
export async function sendContactEmail({
  name,
  email,
  message,
  lang,
}: {
  name: string;
  email: string;
  message: string;
  lang: "vi" | "en";
}): Promise<
  { ok: true; id: string | null } | { ok: false; code: EmailFailureCode }
> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false, code: "email_key_invalid" };

  const sender =
    process.env.RESEND_FROM?.trim() || "SayThi <onboarding@resend.dev>";
  const senderDomain = sender.match(/@([^>\s]+)/)?.[1] ?? "unknown";
  const resend = new Resend(apiKey);
  const subject = `SayThi contact form — ${name}`;
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Page language: ${lang}`,
    "",
    message,
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2933;max-width:640px"><p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Email:</strong> ${escapeHtml(email)}<br><strong>Page language:</strong> ${escapeHtml(lang)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p></div>`;

  try {
    const { data, error } = await resend.emails.send({
      from: sender,
      to: [CONTACT_INBOX],
      replyTo: email,
      subject,
      text,
      html,
    });
    if (error) {
      console.error(
        `Resend contact email failed: ${error.message} (name=${error.name}, status=${error.statusCode ?? "none"}, from=${sender})`,
      );
      await logResendDomains(resend, senderDomain);
      return { ok: false, code: failureCodeFor(error.message) };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    console.error(
      "Resend contact email threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return { ok: false, code: "email_send_failed" };
  }
}
