import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const chromium = () => ({
  enabled: true,
  headless: true,
  instances: [
    { browser: "chromium" as const, viewport: { width: 360, height: 800 } },
  ],
  provider: playwright({ contextOptions: { reducedMotion: "reduce" } }),
});

const stories = await Promise.all(
  ["en", "de", "fr", "it"].map(async (locale) => ({
    extends: true as const,
    plugins: [
      await storybookTest({
        configDir: `${import.meta.dirname}/.storybook`,
        initialGlobals: { locale },
      }),
      // Concurrent Vite optimizations must not overwrite another locale's cache.
      {
        name: `cache-${locale}`,
        config: () => ({ cacheDir: `node_modules/.cache/stories-${locale}` }),
      },
    ],
    test: { name: `stories-${locale}`, browser: chromium() },
  })),
);

export default defineConfig({
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
      "next/server": "next/server.js",
    },
  },
  optimizeDeps: { include: ["next/headers"] },
  test: {
    projects: [
      ...["infra", "unit", "integration"].map((name) => ({
        extends: true as const,
        test: {
          name,
          include: [`tests/${name}/**/*.test.{ts,tsx,mjs}`],
          server: { deps: { inline: ["next-intl"] } },
        },
      })),
      ...stories,
      {
        extends: true,
        test: {
          name: "routes",
          include: ["tests/browser/**/*.browser.tsx"],
          browser: chromium(),
        },
      },
    ],
  },
});
