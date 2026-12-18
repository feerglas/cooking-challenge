import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";
import { origin, screens } from "./environment";

function server(url: string, env: Record<string, string> = {}) {
  return {
    command: `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ${new URL(url).port}`,
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
    url,
    env,
    timeout: 120_000,
    reuseExistingServer: false,
  };
}

const fonts = "**/fonts.spec.ts";
const journey = "**/create-share.spec.ts";
const sharing = "**/sharing.spec.ts";
const deployment = "**/deployment.spec.ts";

export default defineConfig({
  testDir: ".",
  globalSetup: "./environment.ts",
  webServer: server(origin),
  workers: 1,
  fullyParallel: false,
  timeout: 180_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: origin,
    permissions: ["clipboard-read", "clipboard-write"],
    extraHTTPHeaders: { "x-forwarded-for": "203.0.113.10" },
  },
  projects: [
    { name: "fonts", testMatch: fonts },
    {
      name: "routes",
      testMatch: "**/*.spec.ts",
      testIgnore: [fonts, journey, sharing, deployment],
    },
    ...Object.entries(screens).map(([name, viewport], index) => ({
      name,
      testMatch:
        name === "phone" || name === "laptop" ? [journey, sharing] : sharing,
      use: {
        viewport,
        hasTouch: viewport.width < 768,
        // Give each screen its own creation budget on the shared test database.
        extraHTTPHeaders: { "x-forwarded-for": `192.0.2.${index + 1}` },
      },
    })),
    // Deployment settings are process-wide. Only the text of the share link
    // points away from loopback; each simulation runs the same local build.
    ...["preview", "production"].map((name, index) => {
      const baseURL = `http://127.0.0.1:${3001 + index}`;
      return {
        name,
        testMatch: deployment,
        use: {
          baseURL,
          viewport: screens.phone,
          extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${index + 1}` },
        },
        webServer: server(baseURL, {
          CI: "1",
          VERCEL: "1",
          VERCEL_ENV: name,
          VERCEL_URL: "deployment.example",
          SITE_URL: "https://site.example",
        }),
      };
    }),
  ],
});
