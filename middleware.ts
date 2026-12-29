import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { trackPageView } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "hs_session";

function generateSessionId(): string {
  return crypto.randomUUID();
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, API routes, and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/manifest") ||
    /\.(svg|png|jpg|jpeg|gif|ico|webp|css|js)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  // IP allowlist check for admin routes
  if (pathname.startsWith("/admin")) {
    try {
      const setting = await prisma.siteSetting.findUnique({
        where: { key: "adminAllowedIPs" },
      });
      const allowedIPs = setting?.value?.trim();

      if (allowedIPs && allowedIPs.length > 0) {
        const ip =
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request.headers.get("x-real-ip") ??
          null;

        const allowed = allowedIPs
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        if (ip && !allowed.includes(ip)) {
          return new NextResponse("Forbidden: Your IP is not allowed.", {
            status: 403,
            headers: { "Content-Type": "text/plain" },
          });
        }
      }
    } catch {
      // If DB is unavailable, allow access (fail open for usability)
    }
  }

  const sessionIdCookie = request.cookies.get(SESSION_COOKIE);
  const sessionId = sessionIdCookie?.value ?? generateSessionId();

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    null;

  // Track page view without blocking the response
  trackPageView({
    path: pathname,
    referrer: request.headers.get("referer") ?? null,
    userAgent: request.headers.get("user-agent") ?? null,
    ip,
    sessionId,
  }).catch(() => {
    // Analytics must never break navigation
  });

  const response = NextResponse.next();

  if (!sessionIdCookie) {
    response.cookies.set(SESSION_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const runtime = "nodejs";

export const config = {
  matcher: ["/((?!_next|api|favicon|manifest|.*\\..*).*)"],
};
