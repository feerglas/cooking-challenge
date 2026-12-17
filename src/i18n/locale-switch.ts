"use client";

import { useLayoutEffect, useState } from "react";
import { useLocale } from "next-intl";
import type { Locale } from "./routing";

// Switching [locale] remounts the form. Hand off only explicitly opted-in
// fields, in this tab's JS heap, for the duration of that navigation.
const listeners = new Set<() => void>();
let transfer: { target: Locale; fields: Map<symbol, unknown> } | undefined;
let expiry: ReturnType<typeof setTimeout> | undefined;

export function prepareLocaleSwitch(target: Locale) {
  if (!listeners.size) return;
  clearTimeout(expiry);
  transfer = { target, fields: new Map() };
  for (const save of listeners) save();
  // Don't keep private text indefinitely if a navigation is abandoned.
  expiry = setTimeout(() => (transfer = undefined), 60_000);
}

/** The type of a slot ties each field to its own state, including nullable fields. */
export type SwitchSlot<T> = symbol & { readonly value?: T };

export function useSwitchState<T>(slot: SwitchSlot<T>, initial: T) {
  const locale = useLocale();
  const [value, setValue] = useState<T>(() => {
    if (transfer?.target === locale && transfer.fields.has(slot)) {
      return transfer.fields.get(slot) as T;
    }
    return initial;
  });

  useLayoutEffect(() => {
    const save = () => transfer?.fields.set(slot, value);
    if (transfer?.target === locale) {
      transfer.fields.delete(slot);
      if (!transfer.fields.size) {
        clearTimeout(expiry);
        transfer = undefined;
      }
    } else if (transfer) {
      save();
    }
    listeners.add(save);
    return () => {
      listeners.delete(save);
    };
  }, [locale, slot, value]);

  return [value, setValue] as const;
}
