import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(  routing);

// Next 16 runs this file's convention for every matched request; it replaces
// the middleware.ts file convention of earlier majors.
export default function proxy(request: NextRequest) {
  // A bare visit redirects to English (decision-1): the browser's
  // Accept-Language header never picks the locale. Only the NEXT_LOCALE
  // cookie, written when a locale is chosen, changes where / sends the
  // visitor.
  request.headers.delete("accept-language");
  return handleI18nRouting(request);
}

export const config = {
  // Match every path except Next.js internals and files with an extension.
  matcher: "/((?!_next|.*\\..*).*)",
};
