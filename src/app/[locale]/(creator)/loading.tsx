"use client";

import { useTranslations } from "next-intl";

import "../create.css";

/**
 * Keep this streaming boundary inside the creator group: wrapping the
 * legal and missing routes would send HTTP 200 before notFound() runs.
 */
export default function Loading() {
  const t = useTranslations("ui");

  return (
    <div aria-busy="true">
      <span className="cc-visually-hidden">{t("loading")}</span>
      <div className="cc-skeleton cc-skeleton-heading" />
      <div className="cc-skeleton-grid">
        <div className="cc-skeleton cc-skeleton-card" />
        <div className="cc-skeleton cc-skeleton-card" />
        <div className="cc-skeleton cc-skeleton-card" />
      </div>
    </div>
  );
}
