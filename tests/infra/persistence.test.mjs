import { spawnSync } from "node:child_process";
import {
  globSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";
import journal from "../../drizzle/meta/_journal.json";

test("the public database boundary does not expose privileged jobs or mutate saved menus", () => {
  for (const path of globSync("src/**/*.{ts,tsx}")) {
    if (path === "src/db/maintenance.ts") continue;
    const code = readFileSync(path, "utf8");
    expect(code, path).not.toMatch(
      /remove_one_challenge|runMaintenance|PRIVACY_DATABASE_URL/,
    );
    if (!path.startsWith("src/db/")) {
      expect(code, path).not.toMatch(/["'][^"']*\/(?:db|maintenance)\//);
      continue;
    }
    expect(code, path).not.toMatch(
      /\b(?:update|delete\s+from|truncate)\s+(?:public\.)?(?:challenges|courses|course_ingredients)\b/i,
    );
    for (const [, target] of code.matchAll(
      /\.(?:update|delete)\(\s*([^)]+)\)/g,
    )) {
      expect(target).toBe("windows");
    }
    for (const [, statement] of code.matchAll(
      /\.insert\((?:courses|challenges|courseIngredients)\)([^;]*);/g,
    )) {
      expect(statement).not.toContain("onConflictDoUpdate");
    }
  }
});

test("every recorded migration ships with the application", () => {
  const files = globSync("drizzle/*.sql").sort();
  expect(files.length).toBeGreaterThanOrEqual(3);
  expect(files).toEqual(journal.entries.map(({ tag }) => `drizzle/${tag}.sql`));
});

test.each(["preview", "prod"])(
  "%s migrations never fall back to the other environment",
  (target) => {
    const dir = mkdtempSync(join(tmpdir(), "targets-"));
    const direct = `postgres://user@${target}.example/cooking`;
    const run = () =>
      spawnSync(process.execPath, [resolve("scripts/migrate.mjs"), target], {
        cwd: dir,
        encoding: "utf8",
        env: {
          PATH: dir,
          DIRECT_URL: "postgres://postgres@db:5432/cooking_challenge",
        },
      });
    try {
      writeFileSync(
        join(dir, "drizzle-kit"),
        '#!/bin/sh\nprintf "%s %s" "$1" "$DIRECT_URL"\nexit 7\n',
        { mode: 0o700 },
      );
      const file = join(dir, `.env.${target}`);
      const other = target === "preview" ? "prod" : "preview";
      writeFileSync(
        join(dir, `.env.${other}`),
        "DIRECT_URL=postgres://user@wrong.example/test",
      );
      for (const value of [
        undefined,
        "OTHER=one",
        "DIRECT_URL=",
        "DIRECT_URL=postgres://postgres@db:5432/test",
      ]) {
        if (value !== undefined) writeFileSync(file, value);
        const result = run();
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
      }
      writeFileSync(file, `DIRECT_URL="${direct}"`);
      const result = run();
      expect(result.stdout).toBe(`migrate ${direct}`);
      expect(result.status).toBe(7);
    } finally {
      rmSync(dir, { recursive: true });
    }
  },
);
