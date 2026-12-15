import "../src/app/globals.css";

import {
  createNavigation,
  getRouter,
  useParams,
  usePathname,
  useRouter,
} from "@storybook/nextjs-vite/navigation.mock";
import type { Decorator, Preview } from "@storybook/react";
import { NextIntlClientProvider } from "next-intl";

import de from "../messages/de.json";
import en from "../messages/en.json";
import fr from "../messages/fr.json";
import it from "../messages/it.json";
import { routing, type Locale } from "../src/i18n/routing";

// Every catalogue is available to the decorator, so the locale toolbar can
// switch any story between the four languages without reloading (decision-1).
const messages = { de, en, fr, it } as const;

const localeNames: Record<Locale, string> = {
  de: "Deutsch",
  en: "English",
  fr: "Français",
  it: "Italiano",
};

// decision-1: every story is wrapped in NextIntlClientProvider, and the
// next/navigation hooks the stories call are the nextjs-vite framework's
// mocks, because there is no app router in Storybook. createNavigation
// initializes the shared mock router, and the decorator keeps the mocks
// in step with the locale selected in the toolbar; a story can assert
// where the switcher wants to go through getRouter().push.
createNavigation();

const withIntl: Decorator = (Story, context) => {
  const locale = (context.globals.locale as Locale) ?? routing.defaultLocale;

  usePathname.mockImplementation(() => `/${locale}`);
  useParams.mockImplementation(() => ({ locale }));
  useRouter.mockImplementation(() => getRouter());

  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale]}>
      <Story />
    </NextIntlClientProvider>
  );
};

// doc-6 fixes a light and a dark theme. The application follows the
// system preference; stories get an explicit theme on a wrapper, so
// every story can be reviewed in either theme, the way every mockup
// under docs/design/ shows them stacked.
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme === "dark" ? "dark" : "light";

  return (
    <div
      data-theme={theme}
      className="min-h-full bg-[var(--page)] text-[var(--ink)]"
    >
      <Story />
    </div>
  );
};

const preview: Preview = {
  globalTypes: {
    locale: {
      description:
        "Interface locale for every story (decision-1: en, de, fr, it).",
      toolbar: {
        icon: "globe",
        items: routing.locales.map((locale) => ({
          value: locale,
          title: localeNames[locale],
          right: locale,
        })),
        dynamicTitle: true,
      },
    },
    theme: {
      description:
        "Colour theme for every story (doc-6: light and dark; the app itself follows the system).",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light", right: "light" },
          { value: "dark", title: "Dark", right: "dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: routing.defaultLocale,
    theme: "light",
    // Open every story at the doc-4 base case: mobile-first review starts
    // at the narrowest width, and the automated a11y check runs there too.
    // The viewport toolbar still switches to any preset.
    viewport: { value: "small-phone" },
  },
  parameters: {
    // One preset per viewport in doc-4, named as the document names them.
    // Storybook 11 ships what used to be the viewport addon as a core
    // feature, so the presets live here instead of in an addons entry.
    viewport: {
      options: {
        "small-phone": {
          name: "Small phone",
          styles: { width: "360px", height: "800px" },
          type: "mobile",
        },
        phone: {
          name: "Phone",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
        "tablet-portrait": {
          name: "Tablet portrait",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        laptop: {
          name: "Laptop",
          styles: { width: "1280px", height: "800px" },
          type: "desktop",
        },
        "wide-desktop": {
          name: "Wide desktop",
          styles: { width: "1536px", height: "960px" },
          type: "desktop",
        },
      },
    },
    // Lets the framework mount the App Router providers and activate the
    // next/navigation mocks for stories that call usePathname/useParams.
    nextjs: { appDirectory: true },
    // Accessibility violations fail the story tests instead of warning
    // (doc-2 item 4 requires accessibility checks to pass).
    a11y: { test: "error" },
  },
  decorators: [withTheme, withIntl],
};

export default preview;
