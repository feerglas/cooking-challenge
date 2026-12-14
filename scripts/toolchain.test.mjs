// Toolchain pins (TASK-3): the facts this repository promises about its Node
// version and its dependency settle window. These assertions exist so that a
// silent edit to either pinned file fails a check instead of passing review
// unnoticed. No network, no clock: the files are the input.
//
// Run inside the dev container:
//   docker compose run --rm dev node --test scripts/

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test(".nvmrc pins exactly Node 26.15.0", async () => {
  const pin = (await readFile(join(ROOT, ".nvmrc"), "utf8")).trim();
  assert.equal(pin, "26.15.0");
});

test("no second version file exists beside .nvmrc", async () => {
  await assert.rejects(
    readFile(join(ROOT, ".tool-versions"), "utf8"),
    /ENOENT/,
  );
});

test(".npmrc enforces the three-day settle window", async () => {
  const npmrc = await readFile(join(ROOT, ".npmrc"), "utf8");
  const assignments = npmrc
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("min-release-age="));
  // Exactly one assignment: npm lets a later line in the same file override an
  // earlier one, so a second entry could silently change the window.
  assert.deepEqual(assignments, ["min-release-age=3"]);
});
