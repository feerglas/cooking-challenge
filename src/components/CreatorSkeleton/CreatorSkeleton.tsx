"use client";

import { useTranslations } from "next-intl";
import "./CreatorSkeleton.css";

const placeholders = ["first", "second", "third"];

export function CreatorSkeleton() {
  const ui = useTranslations("ui");
  return (
    <div aria-busy>
      <span className="cc-visually-hidden">{ui("loading")}</span>
      <div className="cc-skeleton cc-skeleton-heading" />
      <div className="cc-skeleton-grid">
        {placeholders.map((slot) => (
          <div key={slot} className="cc-skeleton cc-skeleton-card" />
        ))}
      </div>
    </div>
  );
}
