import "server-only";

import { Resend } from "resend";

import { CONTACT_EMAIL } from "@/lib/legal";
import { formatBand } from "@/lib/report-utils";
import type { Report } from "@/lib/types";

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
}): Promise<{ ok: true; id: string | null } | { ok: false }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false };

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

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM?.trim() || "SayThi <onboarding@resend.dev>",
      to: [to],
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) {
      console.error("Resend report email failed:", error.message);
      return { ok: false };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    console.error(
      "Resend report email threw:",
      error instanceof Error ? error.name : "UnknownError",
    );
    return { ok: false };
  }
}
