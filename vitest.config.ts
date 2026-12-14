import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { defineConfig } from "vitest/config";

import type { Locale } from "./src/i18n/routing";

// The four catalogue locales (decision-1). A type-only import keeps the
// config loader free of extensionless runtime imports.
const locales = ["en", "de", "fr", "it"] as const satisfies readonly Locale[];

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url));

// One browser project per catalogue, so `npm test` renders every story in
// all four locales (doc-2 item 4) instead of only whichever locale the
// toolbar happens to select. The default-locale project keeps the plain
// `storybook` name that `vitest --project storybook` addresses.
const storybookProject = async (locale: Locale) => ({
  extends: true as const,
  plugins: [
    // The plugin turns every story listed in .storybook/main.ts into a
    // test that renders it in a real browser; a story that throws fails
    // the run, and parameters.a11y.test "error" turns axe violations into
    // failures too.
    await storybookTest({
      configDir,
      initialGlobals: { locale },
    }),
  ],
  test: {
    name: locale === "en" ? "storybook" : `storybook-${locale}`,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({}),
      // The doc-4 base case: every automated run judges each story at
      // the narrowest viewport, so the overflow acceptance criterion
      // (no horizontal scroll at 360 px, German and French included) is
      // measured, not presumed. The toolbar presets still cover 390 to
      // 1536 for review, and the locale projects cover all four
      // catalogues.
      instances: [
        {
          browser: "chromium" as const,
          viewport: { width: 360, height: 800 },
        },
      ],
    },
  },
});

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // next 16 declares no exports map: its server entry is the root file
      // server.js. Strict ESM resolution (vitest) rejects the extensionless
      // "next/server" that next-intl's dist imports, so point it at the file.
      "next/server": "next/server.js",
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}"],
          server: {
            deps: {
              // next-intl's dist imports "next/server" extensionless, and next 16
              // declares no exports map (its entry is the root file server.js), so
              // native Node resolution fails. Inlining runs the import through
              // Vite's resolver, where the alias above points at the real file.
              inline: ["next-intl"],
            },
          },
        },
      },
      // The storybook projects are declared in board order; Promise.all
      // resolves them together before the projects list is assembled.
      ...(await Promise.all(locales.map(storybookProject))),
    ],
  },
});
