"use client";

import { useLocale, useTranslations } from "next-intl";

import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

import "./create.css";

/**
 * The create route's loading skeleton (doc-5, docs/design/status.html):
 * the header stays outside the busy region, then the heading bar and
 * three card placeholders breathe under aria-busy only with no
 * reduced-motion preference.
 */
export default function Loading() {
  const t = useTranslations("ui");
  const locale = useLocale() as Locale;

  return (
    <main className="cc-create">
      <div className="cc-create-frame">
        <header className="cc-create-header">
          <Link href="/" locale={locale} className="cc-create-brand">
            {t("brandLead")} <em>{t("brandTail")}</em>
          </Link>
          <LocaleSwitcher />
        </header>
        <div aria-busy="true">
          <span className="cc-visually-hidden">{t("loading")}</span>
          <div className="cc-skeleton cc-skeleton-heading" />
          <div className="cc-skeleton-grid">
            <div className="cc-skeleton cc-skeleton-card" />
            <div className="cc-skeleton cc-skeleton-card" />
            <div className="cc-skeleton cc-skeleton-card" />
          </div>
        </div>
      </div>
    </main>
  );
}
