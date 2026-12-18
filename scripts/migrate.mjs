import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Hosted migrations must never fall back to a local or inherited URL.
export function migrationTarget(target) {
  if (!["local", "preview", "prod"].includes(target))
    throw new Error("Unknown environment");
  const { DIRECT_URL } =
    target === "local"
      ? process.env
      : parseEnv(readFileSync(`.env.${target}`, "utf8"));
  if (!DIRECT_URL?.trim()) throw new Error(`Missing DIRECT_URL for ${target}`);
  const url = URL.parse(DIRECT_URL);
  if (
    !url ||
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    !url.hostname
  ) {
    throw new Error("Invalid DIRECT_URL");
  }
  if ((target === "local") !== (url.hostname === "db")) {
    throw new Error("Unexpected database for migration environment");
  }
  return DIRECT_URL;
}

if (import.meta.main) {
  const result = spawnSync("drizzle-kit", ["migrate"], {
    env: { ...process.env, DIRECT_URL: migrationTarget(process.argv[2]) },
    stdio: "inherit",
  });
  process.exitCode = result.status ?? 1;
}
