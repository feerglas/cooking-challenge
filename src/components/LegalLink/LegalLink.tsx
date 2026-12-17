"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import "./LegalLink.css";

export function LegalLink() {
  const locale = useLocale();
  const t = useTranslations("ui");
  const hint = useId();
  return (
    <footer className="cc-legal-footer">
      <a
        href={`/${locale}/legal`}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={hint}
      >
        {t("legalLink")}
      </a>
      <span className="sr-only" id={hint}>
        {t("newTabHint")}
      </span>
    </footer>
  );
}
