import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/admin/auth";
import {
  listTeacherRequests,
  purgeExpiredTeacherAudio,
} from "@/lib/teacher/store";

/** GET /api/admin/teacher-requests returns teacher review requests. */
export async function GET(): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Please sign in as admin." },
      { status: 401 },
    );
  }
  try {
    void purgeExpiredTeacherAudio().catch(() => {});
    const requests = await listTeacherRequests(100);
    return NextResponse.json(
      { requests },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Admin could not load teacher requests.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "We could not load the teacher requests. Please try again." },
      { status: 500 },
    );
  }
}
