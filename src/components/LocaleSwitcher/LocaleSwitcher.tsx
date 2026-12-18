"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check } from "@/components/Check/Check";
import { prepareLocaleSwitch } from "@/i18n/locale-switch";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import "./LocaleSwitcher.css";

const languages = routing.locales;

function move(current: Locale, key: string) {
  const index = languages.indexOf(current);
  const count = languages.length;
  switch (key) {
    case "Home":
      return languages[0];
    case "End":
      return languages[count - 1];
    case "ArrowDown":
      return languages[(index + 1) % count];
    case "ArrowUp":
      return languages[(index + count - 1) % count];
  }
}

export function LocaleSwitcher() {
  const selected = useLocale() as Locale;
  const languageName = useTranslations("ui.languageNames");
  const label = useTranslations("ui")("language");
  const path = usePathname();
  const router = useRouter();
  const group = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const tabStop = useRef<HTMLButtonElement>(null);

  // An open list has exactly one tab stop. Moving it doesn't select a language.
  const [cursor, setCursor] = useState<Locale | null>(null);
  const expanded = cursor !== null;
  useEffect(() => {
    tabStop.current?.focus();
  }, [cursor]);

  useEffect(() => {
    if (!expanded) return;
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setCursor(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);

  function dismiss() {
    setCursor(null);
    trigger.current?.focus();
  }

  function navigate(language: Locale) {
    dismiss();
    if (language !== selected) prepareLocaleSwitch(language);
    const { search, hash } = window.location;
    router.push(path + search + hash, { locale: language });
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    } else if (cursor !== null) {
      const next = move(cursor, event.key);
      if (!next) return;
      event.preventDefault();
      setCursor(next);
    }
  }

  return (
    <div ref={container} className="cc-switch">
      <button
        type="button"
        className="cc-switch-button"
        ref={trigger}
        aria-controls={group}
        aria-expanded={expanded}
        aria-label={`${label}: ${languageName(selected)}`}
        onClick={() => setCursor(expanded ? null : selected)}
      >
        {languageName(selected)}
        <span aria-hidden="true" className="cc-switch-chevron" />
      </button>
      {expanded && (
        <div
          id={group}
          className="cc-switch-menu"
          role="radiogroup"
          aria-label={label}
          onKeyDown={handleKey}
        >
          {languages.map((language) => (
            <button
              key={language}
              className="cc-switch-option"
              type="button"
              role="radio"
              aria-checked={language === selected}
              lang={language}
              ref={cursor === language ? tabStop : null}
              tabIndex={cursor === language ? 0 : -1}
              onFocus={() => setCursor(language)}
              onClick={() => navigate(language)}
            >
              {languageName(language)}
              {language === selected && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
