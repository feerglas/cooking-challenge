import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { defineConfig, type Plugin } from "vitest/config";

import type { Locale } from "./src/i18n/routing";

// The four catalogue locales (decision-1). A type-only import keeps the
// config loader free of extensionless runtime imports.
const locales = ["en", "de", "fr", "it"] as const satisfies readonly Locale[];

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url));

// The storybookTest plugin derives its Vite cacheDir from a hash of
// configDir alone, so several projects sharing one .storybook would
// also share one dependency-optimizer cache. That race was observed the
// hard way with a twenty-project locale-by-viewport matrix: servers
// optimizing into the shared cache corrupted each other with random
// "Failed to resolve" errors in the builder-vite virtual modules. The
// viewport axis moved into the story play functions (see
// src/components/storyAssertions.ts), and this plugin, appended after
// the storybookTest plugins so Vite's later-wins config merge applies,
// keeps one cache per project so the remaining race stays closed.
const viteCacheFor = (projectName: string): Plugin => ({
  name: `vite-cache-${projectName}`,
  config: () => ({
    cacheDir: `node_modules/.cache/storybook/sb-vitest-per-project/${projectName}`,
  }),
});

// One browser project per catalogue, so `npm test` renders every story
// in all four locales (doc-2 item 4) instead of only whichever locale
// the toolbar happens to select. The default-locale project keeps the
// plain `storybook` name that `vitest --project storybook` addresses.
// Each instance is pinned to the doc-4 base viewport: the automated
// a11y check runs there, and every story's play function resizes its
// own iframe through the other four doc-4 widths to assert the layout
// at each of them.
const storybookProject = async (locale: Locale) => {
  const name = locale === "en" ? "storybook" : `storybook-${locale}`;

  return {
    extends: true as const,
    plugins: [
      // The plugin turns every story listed in .storybook/main.ts into a
      // test that renders it in a real browser; a story that throws fails
      // the run, and parameters.a11y.test "error" turns axe violations
      // into failures too.
      ...(await storybookTest({
        configDir,
        initialGlobals: { locale },
      })),
      viteCacheFor(name),
    ],
    test: {
      name,
      browser: {
        enabled: true,
        headless: true,
        // Every doc-6 animation is guarded behind a no-preference media
        // query (decision-4), so the automated runs emulate reduced
        // motion: the guards are genuinely exercised, and freshly
        // mounted cards are visible to the play functions at once
        // instead of mid-enter-animation.
        provider: playwright({
          contextOptions: { reducedMotion: "reduce" },
        }),
        instances: [
          {
            browser: "chromium" as const,
            viewport: { width: 360, height: 800 },
          },
        ],
      },
    },
  };
};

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
  // TASK-28's server action wrapper imports next/headers. Pre-bundle it so
  // the Vite optimizer does not discover it mid-run and reload a browser
  // test that mocks the action module instead (the route test).
  optimizeDeps: {
    include: ["next/headers"],
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.browser.tsx", "**/node_modules/**"],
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
      ...(await Promise.all(locales.map((locale) => storybookProject(locale)))),
      // Route-scope browser tests (TASK-25): the create route and its
      // client form compose the Storybook components and live data, so
      // their five-viewport, four-locale and interaction checks run in
      // a real browser like the stories do.
      {
        extends: true,
        test: {
          name: "route",
          include: ["src/**/*.browser.tsx"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              contextOptions: { reducedMotion: "reduce" },
            }),
            instances: [
              {
                browser: "chromium" as const,
                viewport: { width: 360, height: 800 },
              },
            ],
          },
        },
      },
    ],
  },
});
