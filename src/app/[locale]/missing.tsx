"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import "./create.css";

export function Missing({ challenge = false }: { challenge?: boolean }) {
  const ui = useTranslations("ui");
  const heading = challenge ? ui("challengeMissing") : ui("missingPage");
  return (
    <>
      <h1 className="cc-create-heading">{heading}</h1>
      {challenge && (
        <p className="cc-create-intro">{ui("challengeMissingDetail")}</p>
      )}
      <Link href="/" className="cc-create-retry">
        {ui("createOwn")}
      </Link>
    </>
  );
}
