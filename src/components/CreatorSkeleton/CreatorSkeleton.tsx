"use client";

import { useTranslations } from "next-intl";

import "./CreatorSkeleton.css";

/**
 * The creator route's loading skeleton (doc-8). SiteLayout already
 * paints the header outside this region, so the route composes this
 * component inside that frame instead of repeating the header.
 */
export function CreatorSkeleton() {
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
