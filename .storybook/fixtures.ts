import { routing, type Locale } from "@/i18n/routing";
import en from "../messages/en.json";
import de from "../messages/de.json";
import fr from "../messages/fr.json";
import it from "../messages/it.json";

export const messages = { en, de, fr, it } satisfies Record<Locale, typeof en>;

export function storyLocale(globals: Record<string, unknown>): Locale {
  return (
    routing.locales.find((code) => code === globals.locale) ??
    routing.defaultLocale
  );
}

// Keep the viewport toolbar and the browser checks on the same dimensions.
export const devices = [
  {
    id: "small-phone",
    name: "Small phone",
    type: "mobile",
    width: 360,
    height: 800,
  },
  { id: "phone", name: "Phone", type: "mobile", width: 390, height: 844 },
  {
    id: "tablet-portrait",
    name: "Tablet portrait",
    type: "tablet",
    width: 768,
    height: 1024,
  },
  { id: "laptop", name: "Laptop", type: "desktop", width: 1280, height: 800 },
  {
    id: "wide-desktop",
    name: "Wide desktop",
    type: "desktop",
    width: 1536,
    height: 960,
  },
] as const;
