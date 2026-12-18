"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";
import { Icon } from "@/components/Icon/Icon";
import { LegalLink } from "@/components/LegalLink/LegalLink";
import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import { useSwitchState, type SwitchSlot } from "@/i18n/locale-switch";
import { Link } from "@/i18n/navigation";
import "./SiteLayout.css";

const preference: SwitchSlot<boolean | null> = Symbol("dark-mode");
const system = () => window.matchMedia("(prefers-color-scheme: dark)");
function subscribe(notify: () => void) {
  const media = system();
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const ui = useTranslations("ui");
  const language = useLocale();
  // Keep a manual choice during navigation without storing anything on disk.
  const [override, setDark] = useSwitchState(preference, null);
  const automatic = useSyncExternalStore(
    subscribe,
    () => system().matches,
    () => false,
  );
  const dark = override ?? automatic;
  return (
    <div
      className="cc-site"
      data-theme={override === null ? undefined : dark ? "dark" : "light"}
    >
      <div className="cc-site-content">
        <header className="cc-create-header">
          <Link
            className="cc-create-brand"
            locale={language}
            href="/"
            aria-label={`${ui("brandLead")} ${ui("brandTail")}`}
          >
            <Icon name="chef" size={27} />
          </Link>
          <button
            type="button"
            className="cc-theme"
            aria-label={ui("theme")}
            title={ui("theme")}
            aria-pressed={dark}
            onClick={() => setDark(!dark)}
          >
            <Icon name={dark ? "sun" : "moon"} />
          </button>
          <LocaleSwitcher />
        </header>
        <main className="cc-create-frame">{children}</main>
      </div>
      <LegalLink />
    </div>
  );
}
