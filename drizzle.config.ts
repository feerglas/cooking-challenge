import { defineConfig } from "drizzle-kit";

const direct = process.env.DIRECT_URL;
export default defineConfig({
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  out: "drizzle",
  ...(direct && { dbCredentials: { url: direct } }),
});
