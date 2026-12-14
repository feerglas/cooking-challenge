import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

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
});
