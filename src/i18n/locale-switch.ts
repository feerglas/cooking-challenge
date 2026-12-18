"use client";

import { useLocale } from "next-intl";
import { useLayoutEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";

export type SwitchSlot<T> = symbol & { readonly value?: T };

type Handoff = {
  destination: Locale;
  values: Map<symbol, unknown>;
  timeout: ReturnType<typeof setTimeout>;
};

// These entries only exist in the tab: layout effects don't run during SSR.
const mounted = new Map<symbol, unknown>();
let pending: Handoff | undefined;

function discard() {
  if (pending) clearTimeout(pending.timeout);
  pending = undefined;
}

export function prepareLocaleSwitch(destination: Locale) {
  if (!mounted.size) return;
  discard();
  pending = {
    destination,
    values: new Map(mounted),
    timeout: setTimeout(discard, 60_000),
  };
}

export function useSwitchState<T>(slot: SwitchSlot<T>, initial: T) {
  const locale = useLocale();
  const [value, setValue] = useState<T>(() =>
    pending?.destination === locale && pending.values.has(slot)
      ? (pending.values.get(slot) as T)
      : initial,
  );

  useLayoutEffect(() => {
    mounted.set(slot, value);
    // Consume only on commit. A render can be retried, and the outgoing
    // form may receive more edits while the next language is loading.
    if (pending?.destination === locale) {
      pending.values.delete(slot);
      if (!pending.values.size) discard();
    } else {
      pending?.values.set(slot, value);
    }
    return () => {
      mounted.delete(slot);
    };
  }, [locale, slot, value]);

  return [value, setValue] as const;
}
