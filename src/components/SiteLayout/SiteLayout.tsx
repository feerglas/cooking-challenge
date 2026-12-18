import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LegalLink } from "@/components/LegalLink/LegalLink";
import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import { Link } from "@/i18n/navigation";
import "./SiteLayout.css";

function SiteHeader() {
  const ui = useTranslations("ui");
  const language = useLocale();
  return (
    <header className="cc-create-header">
      <Link className="cc-create-brand" locale={language} href="/">
        {ui("brandLead")} <em>{ui("brandTail")}</em>
      </Link>
      <LocaleSwitcher />
    </header>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="cc-site">
      <div className="cc-site-content">
        <SiteHeader />
        <main className="cc-create-frame">{children}</main>
      </div>
      <LegalLink />
    </div>
  );
}
