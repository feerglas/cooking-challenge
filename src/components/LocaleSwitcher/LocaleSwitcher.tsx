"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Check } from "../Check/Check";
import { usePathname, useRouter } from "../../i18n/navigation";
import { routing, type Locale } from "../../i18n/routing";

import "./LocaleSwitcher.css";

/**
 * The language disclosure of doc-6 (TASK-15): presentational. The menu
 * carries every language in its own name, the active one in the
 * selected fill with the check; choosing one navigates through the
 * next-intl router. Nothing opens on hover.
 */
export function LocaleSwitcher() {
  const t = useTranslations("ui");
  // Language names are not translated copy (doc-5): each appears in
  // its own language in every catalogue, so one namespace serves all.
  const tName = useTranslations("ui.languageNames");
  // useLocale reports the active locale as a plain string; the routing
  // module is the source of the Locale union it belongs to.
  const locale = useLocale() as Locale;
  // The next-intl pathname carries no locale prefix; pushing it with
  // the target locale keeps the reader on the same page in the other
  // language - the switch itself is the router's, verified end to end
  // by DRAFT-15.
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const optionsRef = useRef<Array<HTMLButtonElement | null>>([]);

  // Opening the menu lands focus on the checked option, the disclosure
  // pattern: the arrows then move between options from there.
  useEffect(() => {
    if (open) {
      optionsRef.current[routing.locales.indexOf(locale)]?.focus();
    }
  }, [open, locale]);

  const switchTo = (target: Locale) => {
    setOpen(false);
    router.push(pathname, { locale: target });
  };

  // The radiogroup keyboard pattern: arrows and Home/End move between
  // the options, since only the checked one joins the tab order.
  const onKeyDown = (event: KeyboardEvent) => {
    const order = routing.locales;
    const active = order.indexOf(locale);
    let next: number | null = null;
    if (event.key === "ArrowDown") {
      next = (active + 1) % order.length;
    } else if (event.key === "ArrowUp") {
      next = (active - 1 + order.length) % order.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = order.length - 1;
    }
    if (next !== null) {
      event.preventDefault();
      optionsRef.current[next]?.focus();
    }
  };

  return (
    <div className="cc-switch">
      <button
        type="button"
        className="cc-switch-button"
        aria-label={`${t("language")}: ${tName(locale)}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        {tName(locale)}
        <span className="cc-switch-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={menuId}
          role="radiogroup"
          aria-label={t("language")}
          className="cc-switch-menu"
          onKeyDown={onKeyDown}
        >
          {routing.locales.map((option, index) => {
            const active = option === locale;
            return (
              <button
                key={option}
                ref={(node) => {
                  optionsRef.current[index] = node;
                }}
                type="button"
                role="radio"
                lang={option}
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                className="cc-switch-option"
                onClick={() => switchTo(option)}
              >
                {tName(option)}
                {active && <Check />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
