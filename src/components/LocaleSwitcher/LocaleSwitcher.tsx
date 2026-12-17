"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Check } from "../Check/Check";
import { usePathname, useRouter } from "../../i18n/navigation";
import { prepareLocaleSwitch } from "../../i18n/locale-switch";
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
  const disclosureRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  // The roving tab stop: null whenever the menu is closed, so the
  // checked option holds it by default; keyboard and focus events move
  // it while the menu is open, and closing hands it back.
  const [rovingIndex, setRovingIndex] = useState<number | null>(null);
  const checkedIndex = routing.locales.indexOf(locale);
  const activeIndex = rovingIndex ?? checkedIndex;

  // Opening the menu lands focus on the roving option, the disclosure
  // pattern; the effect only focuses, never sets state.
  useEffect(() => {
    if (open) {
      optionsRef.current[activeIndex]?.focus();
    }
  }, [open, activeIndex]);

  // A tap outside the switcher closes the menu: the open menu overlays
  // later content, so a reader who opens it by accident can dismiss it
  // by tapping anywhere and must not have to reach back to the header.
  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setRovingIndex(null);
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setRovingIndex(null);
    setOpen(false);
    // Keep the keyboard user in the header instead of dropping them on
    // the page body (the ux round of 14 December 2026).
    disclosureRef.current?.focus();
  };

  const switchTo = (target: Locale) => {
    close();
    if (target !== locale) prepareLocaleSwitch(target);
    const { search, hash } = window.location;
    router.push(`${pathname}${search}${hash}`, { locale: target });
  };

  const toggle = () => {
    if (open) {
      setRovingIndex(null);
    }
    setOpen(!open);
  };

  // The radiogroup keyboard pattern: arrows and Home/End move the roving
  // tab stop from wherever it stands, since only that option joins the
  // tab order. Escape closes the menu back onto the disclosure.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    const order = routing.locales;
    let next: number | null = null;
    if (event.key === "ArrowDown") {
      next = (activeIndex + 1) % order.length;
    } else if (event.key === "ArrowUp") {
      next = (activeIndex - 1 + order.length) % order.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = order.length - 1;
    }
    if (next !== null) {
      event.preventDefault();
      setRovingIndex(next);
      optionsRef.current[next]?.focus();
    }
  };

  return (
    <div className="cc-switch" ref={rootRef}>
      <button
        ref={disclosureRef}
        type="button"
        className="cc-switch-button"
        aria-label={`${t("language")}: ${tName(locale)}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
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
            const checked = option === locale;
            return (
              <button
                key={option}
                ref={(node) => {
                  optionsRef.current[index] = node;
                }}
                type="button"
                role="radio"
                lang={option}
                aria-checked={checked}
                tabIndex={index === activeIndex ? 0 : -1}
                className="cc-switch-option"
                onFocus={() => setRovingIndex(index)}
                onClick={() => switchTo(option)}
              >
                {tName(option)}
                {checked && <Check />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
