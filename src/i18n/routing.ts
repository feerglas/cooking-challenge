import { defineRouting } from "next-intl/routing";

const locales = ["en", "de", "fr", "it"] as const;
export type Locale = (typeof locales)[number];

// The first language is also the destination of every unprefixed visit.
export const routing = defineRouting({
  locales,
  defaultLocale: locales[0],
  localePrefix: "always",
  localeCookie: false,
  localeDetection: false,
});
