import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescriptConfig from "eslint-config-next/typescript";

const config = [
  // Generated build output, not source: the storybook static build.
  { ignores: ["storybook-static/**"] },
  ...coreWebVitals,
  ...typescriptConfig,
  // TASK-19 AC #5: every table is reached through the one data-access
  // module in src/db, which connects with the pooled URL and prepare
  // disabled. Nothing outside that folder may import the driver or the
  // ORM, so a query cannot appear anywhere else. src/db itself is
  // exempt, and drizzle.config.ts at the root is drizzle-kit's
  // configuration, not a query.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/db/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["drizzle-orm", "drizzle-orm/*", "postgres"],
              message:
                'Database access lives only in src/db (TASK-19): import its exported functions from "@/db" instead.',
            },
          ],
        },
      ],
    },
  },
];

export default config;
