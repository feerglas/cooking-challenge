import type { Metadata } from "next";
import type { ComponentProps } from "react";
import { LegalDocument } from "@/components/LegalDocument/LegalDocument";
import type { Locale } from "@/i18n/routing";
import {
  activateLocale,
  requireLocale,
  type LocalizedRoute,
} from "../page-locale";

type LegalCopy = ComponentProps<typeof LegalDocument>["copy"];

async function legalCopy(language: Locale): Promise<LegalCopy> {
  const { default: document } = await import(
    `../../../../messages/legal/${language}.json`
  );
  return document;
}

export async function generateMetadata({
  params,
}: LocalizedRoute): Promise<Metadata> {
  const language = requireLocale((await params).locale);
  const { title } = await legalCopy(language);
  return { robots: { follow: false, index: false }, title };
}

export default async function LegalPage({ params }: LocalizedRoute) {
  const language = activateLocale((await params).locale);
  return <LegalDocument copy={await legalCopy(language)} />;
}
