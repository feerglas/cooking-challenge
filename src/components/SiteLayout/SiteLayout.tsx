import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "../../i18n/navigation";
import { LegalLink } from "../LegalLink/LegalLink";
import { LocaleSwitcher } from "../LocaleSwitcher/LocaleSwitcher";
import "./SiteLayout.css";

export function SiteLayout({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const t = useTranslations("ui");
  return (
    <div className="cc-site">
      <div className="cc-site-content">
        <header className="cc-create-header">
          <Link href="/" locale={locale} className="cc-create-brand">
            {t("brandLead")} <em>{t("brandTail")}</em>
          </Link>
          <LocaleSwitcher />
        </header>
        <main className="cc-create-frame">{children}</main>
      </div>
      <LegalLink />
    </div>
  );
}
