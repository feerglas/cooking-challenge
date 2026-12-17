"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import "../../create.css";

export default function ChallengeNotFound() {
  const t = useTranslations("ui");
  return (
    <>
      <h1 className="cc-create-heading">{t("challengeMissing")}</h1>
      <p className="cc-create-intro">{t("challengeMissingDetail")}</p>
      <Link className="cc-create-retry" href="/">
        {t("createOwn")}
      </Link>
    </>
  );
}
