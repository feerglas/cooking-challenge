"use client";

import { useTranslations } from "next-intl";
import { Screen } from "@/app/[locale]/screen";
import "./CreatorSkeleton.css";

export function CreatorSkeleton() {
  const ui = useTranslations("ui");
  return (
    <Screen heading={ui("createHeading")}>
      <div aria-busy>
        <span className="cc-visually-hidden">{ui("loading")}</span>
        <div className="cc-skeleton cc-skeleton-heading" />
        <div className="cc-skeleton cc-skeleton-card" />
      </div>
    </Screen>
  );
}
