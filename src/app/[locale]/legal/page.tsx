import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";

import { LegalDocument } from "@/components/LegalDocument/LegalDocument";
import { routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

async function loadDocument({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const copy = (await import(`../../../../messages/legal/${locale}.json`))
    .default;
  return { locale, copy };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { copy } = await loadDocument(props);
  return { title: copy.title, robots: { index: false, follow: false } };
}

export default async function LegalPage(props: Props) {
  const { locale, copy } = await loadDocument(props);
  setRequestLocale(locale);
  return <LegalDocument copy={copy} />;
}
