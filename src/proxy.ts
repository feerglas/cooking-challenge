import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

// The proxy and client navigation share URL-only routing (decision-5).
const localize = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const response = localize(request);
  // Protect both the initial language redirect and the localized response,
  // including missing challenges. Do not advertise token-bearing alternates.
  if (/^\/(?:[^/]+\/)?c(?:\/|$)/.test(request.nextUrl.pathname)) {
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Robots-Tag", "noindex");
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.delete("link");
  }
  return response;
}

export const config = {
  // Match every path except Next.js internals and files with an extension.
  matcher: ["/((?!_next|.*\\..*).*)", "/c/:path*", "/:locale/c/:path*"],
};
