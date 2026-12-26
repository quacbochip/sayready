import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { isEmailConfigured, sendTeacherResultEmail } from "@/lib/email";
import { captureServerError } from "@/lib/observability";
import {
  getTeacherRequest,
  markTeacherEmailSent,
  purgeExpiredTeacherAudio,
  saveTeacherScore,
} from "@/lib/teacher/store";
import { validateTeacherScore } from "@/lib/teacher/validation";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/admin/teacher-requests/[id]
 * Saves the teacher's bands and feedback, then emails the result to the
 * student. Sending again updates the score and emails the new result.
 */
export async function POST(
  request: Request,
  { params }: RouteParams,
): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  const { id } = await params;
  void purgeExpiredTeacherAudio().catch(() => {});

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid score." }, { status: 400 });
  }
  const parsed = validateTeacherScore(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const existing = await getTeacherRequest(id);
    if (!existing) {
      return NextResponse.json(
        { error: "This request does not exist." },
        { status: 404 },
      );
    }
    const saved = await saveTeacherScore(id, parsed.score);
    if (!saved) {
      return NextResponse.json(
        { error: "This request does not exist." },
        { status: 404 },
      );
    }

    if (!isEmailConfigured()) {
      return NextResponse.json({
        ok: true,
        emailed: false,
        warning: "Score saved. Email is not set up, so the student was not emailed.",
        request: saved,
      });
    }
    const sent = await sendTeacherResultEmail({
      to: saved.email,
      lang: saved.lang === "vi" ? "vi" : "en",
      testTitle: saved.testTitle,
      score: parsed.score,
    });
    if (!sent.ok) {
      captureServerError(new Error("Teacher result email failed"), {
        route: "/api/admin/teacher-requests/[id]",
        code: sent.code,
      });
      return NextResponse.json({
        ok: true,
        emailed: false,
        warning:
          "Score saved, but the email could not be sent. Check the email settings, then send again.",
        request: saved,
      });
    }
    await markTeacherEmailSent(id);
    const updated = (await getTeacherRequest(id)) ?? saved;
    return NextResponse.json({ ok: true, emailed: true, request: updated });
  } catch (error) {
    console.error(
      "Admin could not save a teacher score.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not save the teacher score. Please try again." },
      { status: 500 },
    );
  }
}
