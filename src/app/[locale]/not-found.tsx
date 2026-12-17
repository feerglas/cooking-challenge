"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import "./create.css";

export default function NotFound() {
  const t = useTranslations("ui");
  return (
    <>
      <h1 className="cc-create-heading">{t("missingPage")}</h1>
      <Link className="cc-create-retry" href="/">
        {t("createOwn")}
      </Link>
    </>
  );
}
