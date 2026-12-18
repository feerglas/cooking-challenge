"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";
import "./LegalLink.css";

export function LegalLink() {
  const description = useId();
  const href = `/${useLocale()}/legal`;
  const ui = useTranslations("ui");

  return (
    <footer className="cc-legal-footer">
      <a
        aria-describedby={description}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        {ui("legalLink")}
      </a>
      <span id={description} className="sr-only">
        {ui("newTabHint")}
      </span>
      <p>
        <span>© 2026 Yves Tscherry.</span> {ui("footerTagline")}
      </p>
    </footer>
  );
}
