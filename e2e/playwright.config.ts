import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export default defineConfig({
  testDir: ".",
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3000",
    headless: true,
    extraHTTPHeaders: { "x-forwarded-for": "203.0.113.10" },
    permissions: ["clipboard-read", "clipboard-write"],
  },
  webServer: {
    command: "npx next start --hostname 127.0.0.1 --port 3000",
    cwd: root,
    url: "http://127.0.0.1:3000",
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: "fonts", testMatch: /fonts\.spec\.ts/ },
    {
      name: "phone",
      testMatch: /create-share\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 } },
    },
    {
      name: "laptop",
      testMatch: /create-share\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
});
