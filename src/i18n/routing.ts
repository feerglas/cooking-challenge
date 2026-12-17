import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // English is the locale a bare visit redirects to (decision-1).
  locales: ["en", "de", "fr", "it"],
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
});

export type Locale = (typeof routing.locales)[number];
