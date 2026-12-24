import { clerkMiddleware } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
} from "next/server";

const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY,
);

let clerk: NextMiddleware | null = null;

// Clerk only needs to run when a request has a session or starts a sign-in.
// Public pages and API routes have no server-side auth, so skip it for them.
const CLERK_COOKIE_PREFIXES = ["__session", "__client_uat", "__clerk"];

function mayNeedClerk(request: NextRequest): boolean {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname.startsWith("/__clerk")) return true;
  if (pathname.startsWith("/api/") || pathname.startsWith("/trpc")) return false;
  if (
    searchParams.has("__clerk_handshake") ||
    searchParams.has("__clerk_db_jwt")
  ) {
    return true;
  }
  return request.cookies
    .getAll()
    .some((cookie) =>
      CLERK_COOKIE_PREFIXES.some((prefix) => cookie.name.startsWith(prefix)),
    );
}

/** MP3 files are only served through the signed /api/audio route. */
function isBlockedAudioPath(pathname: string): boolean {
  return pathname.toLowerCase().startsWith("/audio/");
}

/** Runs Clerk session handling only when Clerk keys are set and the request needs it. */
export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (isBlockedAudioPath(request.nextUrl.pathname)) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }
  if (!hasClerkKeys) return NextResponse.next();
  if (!mayNeedClerk(request)) return NextResponse.next();
  if (!clerk) clerk = clerkMiddleware();
  return clerk(request, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
