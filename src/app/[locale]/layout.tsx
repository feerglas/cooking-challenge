import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { routing } from "@/i18n/routing";
import { activateLocale, type LocalizedRoute } from "./page-locale";
import "../globals.css";

export function generateStaticParams() {
  return Array.from(routing.locales, (locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocalizedRoute): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  // A client navigation to a share can reuse the creator's document.
  const home = await getTranslations({ namespace: "HomePage", locale });
  return { referrer: "no-referrer", title: home("title") };
}

type LayoutProps = LocalizedRoute & { children: ReactNode };

export default async function LocaleLayout({ params, children }: LayoutProps) {
  const language = activateLocale((await params).locale);
  return (
    <html lang={language}>
      <body>
        <NextIntlClientProvider>
          <SiteLayout>{children}</SiteLayout>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
