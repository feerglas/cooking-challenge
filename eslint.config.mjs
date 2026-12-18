import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig(
  globalIgnores([
    "storybook-static/**",
    "prototypes/**",
    "test-results/**",
    "playwright-report/**",
  ]),
  next,
  typescript,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/db/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "postgres",
                "drizzle-orm",
                "drizzle-orm/**",
                "**/db/*",
                "**/maintenance/*",
              ],
              message:
                "Use the public database module, never internal tables or operator APIs.",
            },
          ],
        },
      ],
    },
  },
);
