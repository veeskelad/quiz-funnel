import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function withSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set("X-DNS-Prefetch-Control", "off");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://*.supabase.co; img-src 'self' data: blob:; frame-ancestors 'none'"
  );
  return response;
}

function isLocalhostOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function middleware(req: NextRequest) {
  // CORS + Content-Type checks on POST /api/* only
  if (req.method === "POST" && req.nextUrl.pathname.startsWith("/api/")) {
    const origin = req.headers.get("origin");
    const selfOrigin = new URL(req.url).origin;

    // Reject POST without any origin indicator (non-browser or stripped)
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (!origin && secFetchSite !== "same-origin") {
      return withSecurityHeaders(
        NextResponse.json({ error: "Forbidden" }, { status: 403 })
      );
    }

    if (origin && origin !== selfOrigin && !isLocalhostOrigin(origin)) {
      console.warn("[cors] blocked origin:", origin, "expected:", selfOrigin);
      return withSecurityHeaders(
        NextResponse.json({ error: "Forbidden" }, { status: 403 })
      );
    }

    const contentType = req.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      return withSecurityHeaders(
        NextResponse.json({ error: "Unsupported Media Type" }, { status: 415 })
      );
    }

    // Reject oversized payloads (quiz data is <10KB)
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 51200) {
      return withSecurityHeaders(
        NextResponse.json({ error: "Payload too large" }, { status: 413 })
      );
    }
  }

  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/).*)",
  ],
};
