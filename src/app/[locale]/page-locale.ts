import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";

export type LocalizedRoute = {
  params: Promise<{ locale: string }>;
};

export function requireLocale(prefix: string): Locale {
  return hasLocale(routing.locales, prefix) ? prefix : notFound();
}

// A layout and its page can be rendered independently by Next.
export function activateLocale(prefix: string) {
  const locale = requireLocale(prefix);
  setRequestLocale(locale);
  return locale;
}
