import "@/app/globals.css";
import type { Preview } from "@storybook/react";
import * as navigation from "@storybook/nextjs-vite/navigation.mock";
import { NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { devices, messages, storyLocale } from "./fixtures";

const screens = Object.fromEntries(
  devices.map(({ id, name, type, width, height }) => [
    id,
    { name, type, styles: { width: `${width}px`, height: `${height}px` } },
  ]),
);

function choice(value: string, title: string) {
  return { title, value, right: value };
}

export default {
  initialGlobals: {
    theme: "light",
    viewport: { value: devices[0].id },
    locale: routing.defaultLocale,
  },
  globalTypes: {
    locale: {
      description: "Interface language",
      toolbar: {
        icon: "globe",
        dynamicTitle: true,
        items: routing.locales.map((code) =>
          choice(code, messages[code].ui.languageNames[code]),
        ),
      },
    },
    theme: {
      description: "Colour theme",
      toolbar: {
        icon: "mirror",
        dynamicTitle: true,
        items: [choice("light", "Light"), choice("dark", "Dark")],
      },
    },
  },
  parameters: {
    // The Next framework loader initializes the mocked app router for each story.
    nextjs: { appDirectory: true },
    a11y: { test: "error" },
    viewport: { options: screens },
  },
  decorators: [
    (Story, { globals, id }) => {
      const locale = storyLocale(globals);
      navigation.usePathname.mockReturnValue(`/${locale}`);
      navigation.useParams.mockReturnValue({ locale });
      navigation.useRouter.mockImplementation(() => ({
        ...navigation.getRouter(),
        bfcacheId: id,
      }));

      return (
        <NextIntlClientProvider messages={messages[locale]} locale={locale}>
          <div
            className="min-h-full bg-[var(--page)] text-[var(--ink)]"
            data-theme={globals.theme === "dark" ? "dark" : "light"}
          >
            <Story />
          </div>
        </NextIntlClientProvider>
      );
    },
  ],
} satisfies Preview;
