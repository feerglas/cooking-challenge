import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

const route = createMiddleware(routing);

function isChallengePath(path: string) {
  const [, first, second] = path.split("/", 3);
  return first === "c" || (first !== "" && second === "c");
}

export default function proxy(request: NextRequest) {
  const result = route(request);
  const { pathname, searchParams } = request.nextUrl;
  if (!isChallengePath(pathname) && !searchParams.has("from")) return result;

  // Even redirects and missing shares can reveal a token in alternate URLs.
  const { headers } = result;
  headers.delete("Link");
  headers.set("Cache-Control", "private, no-store");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Robots-Tag", "noindex");
  return result;
}

export const config = {
  // A malformed share containing a dot still needs the privacy headers.
  matcher: ["/((?!_next|.*\\..*).*)", "/c/:path*", "/:locale/c/:path*"],
};
