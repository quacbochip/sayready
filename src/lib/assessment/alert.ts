import "server-only";

import { sendScoringAlertEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";

import type { ScoringAlertNotice } from "./scoring-health";

const REASON_LABELS: Record<string, string> = {
  failure_rate: "Scoring failures",
  slow_scoring: "Slow scoring",
  failure_rate_and_slow_scoring: "Scoring failures and slow scoring",
};

/**
 * Sends one scoring alert to the server log, Sentry and the operator inbox.
 * The message holds counts and latency only: never answers, transcripts or audio.
 */
export async function notifyScoringAlert(
  notice: ScoringAlertNotice,
): Promise<void> {
  const label = REASON_LABELS[notice.reasonLabel] ?? "Scoring alert";
  console.error(`Scoring alert (${notice.reasonLabel}): ${notice.summary}`);
  captureServerError(new Error(`Scoring alert: ${notice.reasonLabel}`), {
    area: "assessment",
    summary: notice.summary,
  });
  const sent = await sendScoringAlertEmail({
    subject: `SayThi scoring alert: ${label}`,
    lines: [
      notice.summary,
      "",
      ...notice.details,
      "",
      `Time: ${new Date(notice.at).toISOString()}`,
      "Open /admin -> Scoring health for the current numbers.",
    ],
  });
  if (!sent) {
    console.error(
      "Scoring alert email was not sent. Check RESEND_API_KEY and ALERT_EMAIL.",
    );
  }
}
