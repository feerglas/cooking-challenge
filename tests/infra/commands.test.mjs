import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, onTestFinished, test } from "vitest";
import manifest from "../../package.json";

// Stub the executable boundary, not the dispatcher. No Docker socket in CI.
function harness() {
  const dir = mkdtempSync(join(tmpdir(), "commands-"));
  onTestFinished(() => rmSync(dir, { recursive: true }));
  const log = join(dir, "calls");
  for (const tool of ["docker", "npm", "next", "storybook"]) {
    writeFileSync(
      join(dir, tool),
      `#!/bin/sh
echo "\${0##*/} $*" >> "$CALLS"
case "$*" in *"$STOP_AT"*) exit 42 ;; esac
`,
      { mode: 0o700 },
    );
  }
  return (command, stopAt = "never") => {
    const result = spawnSync("sh", ["-c", command], {
      env: { PATH: `${dir}:${process.env.PATH}`, CALLS: log, STOP_AT: stopAt },
      encoding: "utf8",
    });
    const calls = readFileSync(log, "utf8").trim().split("\n");
    return { status: result.status, calls };
  };
}

test.each([
  ["db:migrate", 1],
  ["db:seed", 2],
  ["never", 3],
])("local startup stops at the first error (%s)", (stopAt, steps) => {
  const { calls, status } = harness()(manifest.scripts.dev, stopAt);
  expect(status).toBe(steps === 3 ? 0 : 42);
  expect(calls).toEqual(
    [
      "npm run db:migrate",
      "npm run db:seed",
      "next dev --hostname 0.0.0.0",
    ].slice(0, steps),
  );
});

test("storybook never starts a migration or seed", () => {
  const { calls, status } = harness()(manifest.scripts.storybook);
  expect(status).toBe(0);
  expect(calls).toEqual(["storybook dev --host 0.0.0.0 --port 6006 --no-open"]);
});

test.each([
  ["unit", ""],
  ["browser", ""],
  ["infra", ""],
  ["static", ""],
  ["integration", "test-db"],
  ["e2e", "e2e-db"],
  ["all", "test-db e2e-db"],
])(
  "%s provisions only its fixtures and propagates failure after cleanup",
  (suite, databases) => {
    const run = harness();
    const { calls, status } = run(`./check ${suite} 'two words'`, "run --rm");
    expect(status).toBe(42);
    const prefix = calls[0].match(
      /^docker compose -p cooking-check-\d+ -f tests\/infra\/compose.yaml /,
    )?.[0];
    expect(prefix).toBeTruthy();
    expect(calls).toEqual(
      [
        "build runner",
        ...(databases ? [`up -d --wait ${databases}`] : []),
        `run --rm -T runner ${suite} two words`,
        "down --volumes --rmi local",
      ].map((command) => prefix + command),
    );
  },
);
