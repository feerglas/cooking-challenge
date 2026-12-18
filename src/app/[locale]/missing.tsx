"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Screen } from "./screen";

export function Missing({ challenge = false }: { challenge?: boolean }) {
  const ui = useTranslations("ui");
  const heading = challenge ? ui("challengeMissing") : ui("missingPage");
  return (
    <Screen
      heading={heading}
      intro={challenge ? ui("challengeMissingDetail") : undefined}
    >
      <Link href="/" className="cc-create-retry">
        {ui("createOwn")}
      </Link>
    </Screen>
  );
}
