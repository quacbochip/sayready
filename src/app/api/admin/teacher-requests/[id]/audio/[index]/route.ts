import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import { teacherAudioSignedUrl } from "@/lib/teacher/audio-storage";
import { getTeacherRequest } from "@/lib/teacher/store";
import { isTeacherAudioObjectKey } from "@/lib/teacher/validation";

interface RouteParams {
  params: Promise<{ id: string; index: string }>;
}

/**
 * GET /api/admin/teacher-requests/[id]/audio/[index]
 * Admin only. Redirects to a short-lived private link for one recording.
 */
export async function GET(
  _request: Request,
  { params }: RouteParams,
): Promise<Response> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const { id, index } = await params;
  const audioIndex = Number(index);
  if (!Number.isSafeInteger(audioIndex) || audioIndex < 0 || audioIndex > 50) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  try {
    const request = await getTeacherRequest(id);
    const audio = request?.audio[audioIndex];
    if (!audio || !isTeacherAudioObjectKey(audio.key)) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    const location = teacherAudioSignedUrl(audio.key, 120);
    if (!location) {
      return NextResponse.json(
        { error: "Storage is not configured." },
        { status: 503 },
      );
    }
    return new Response(null, {
      status: 307,
      headers: {
        Location: location,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(
      "Admin could not open a teacher recording.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not open the recording." },
      { status: 500 },
    );
  }
}
