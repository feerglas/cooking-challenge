import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";

// Only UI strings go to the client provider, never the legal documents.
const translations = {
  en: () => import("../../messages/en.json"),
  de: () => import("../../messages/de.json"),
  fr: () => import("../../messages/fr.json"),
  it: () => import("../../messages/it.json"),
} satisfies Record<Locale, () => Promise<unknown>>;

export default getRequestConfig(async (request) => {
  const prefix = await request.requestLocale;
  const locale = hasLocale(routing.locales, prefix)
    ? prefix
    : routing.defaultLocale;
  const { default: messages } = await translations[locale]();
  return { messages, locale };
});
