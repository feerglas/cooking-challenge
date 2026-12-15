import { defineConfig } from "drizzle-kit";

/**
 * drizzle-kit configuration (decision-1, TASK-19): `npm run
 * db:migrate` runs `drizzle-kit migrate` against `DIRECT_URL` — the
 * unpooled connection, which keeps prepared statements, unlike the
 * app's pooled runtime URL. Migrations are a deliberate pre-release
 * step, applied to Neon's `preview` branch first and `main` second,
 * never during a Vercel build and never concurrently.
 *
 * `npm run db:generate` turns `src/db/schema.ts` into SQL under
 * `drizzle/`; row-count limits (courses per challenge, ingredients per
 * course) are triggers appended to the generated file by hand, because
 * no column or table constraint can express them.
 *
 * DIRECT_URL comes from the environment: the dev Compose service passes
 * `.env.local` through `env_file` for local runs, while the hosted
 * branches migrate through `npm run db:migrate:preview` and `npm run
 * db:migrate:prod`, which take DIRECT_URL from `.env.preview` and
 * `.env.prod` alone — written by `npm run env:pull:preview` and `npm
 * run env:pull:prod` (TASK-22), never from an exported variable.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // No connection happens at config load — `generate` works without
    // it — and `npm run db:migrate` refuses early in
    // scripts/dev-tasks.sh when the variable is missing.
    url: process.env.DIRECT_URL ?? "",
  },
});
