// Toolchain pins (TASK-3): the facts this repository promises about its Node
// version and its dependency settle window. These assertions exist so that a
// silent edit to either pinned file fails a check instead of passing review
// unnoticed. No network, no clock: the files are the input.
//
// TASK-7 adds the dev-server facts: which npm scripts start the servers and
// which marker tells the wrapper it is already inside the dev container.
//
// TASK-9 adds the dev-tasks facts: which npm scripts run the suite and the
// image build through scripts/dev-tasks.sh, and that no pretest hook ever
// returns — the browser install lives on the wrapper's in-container path,
// so no environment outside the container downloads a browser.
//
// TASK-17 adds the engines facts: package.json pins the same Node version as
// .nvmrc, so the manifest and the version file never disagree about the
// runtime a hosted build uses, and .npmrc makes that pin hard, so a build
// attempted on another Node version fails instead of warning.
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

test("package.json pins the same Node version as .nvmrc", async () => {
  const pin = (await readFile(join(ROOT, ".nvmrc"), "utf8")).trim();
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // Vercel resolves the build's Node version from .nvmrc and engines.node, so
  // a drift between them would make the hosted build and the dev container
  // disagree about the runtime without failing either.
  assert.equal(pkg.engines.node, pin);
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

test(".npmrc makes the engines.node pin hard", async () => {
  const npmrc = await readFile(join(ROOT, ".npmrc"), "utf8");
  const assignments = npmrc
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("engine-strict="));
  // Exactly one assignment, true: without it npm treats engines.node as a
  // warning, so an install or build attempted on another Node version would
  // silently continue on the unpinned runtime.
  assert.deepEqual(assignments, ["engine-strict=true"]);
});

test("dev and storybook scripts route through the dev-server wrapper", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  for (const name of ["dev", "storybook"]) {
    assert.match(
      pkg.scripts[name],
      /scripts\/dev-server\.sh/,
      `npm run ${name} must go through scripts/dev-server.sh`,
    );
  }
});

test("the compose dev service sets the container marker", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  const lines = compose.split("\n");
  const start = lines.findIndex((line) => line === "  dev:");
  assert.ok(start !== -1, "compose.yaml has no dev: service");
  // Collect the service block: it ends at the next non-blank line indented
  // two spaces or fewer (another service or a top-level key such as
  // volumes:).
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) break;
    block.push(line);
  }
  // scripts/dev-server.sh starts the bare server command only when it finds
  // this marker, so a dropped or renamed entry silently changes which
  // environment npm run dev thinks it is in.
  assert.ok(
    block.some((line) => line.trim() === 'DEV_CONTAINER: "1"'),
    "the dev service must set DEV_CONTAINER for scripts/dev-server.sh",
  );
});

test("test and build:dev scripts route through the dev-tasks wrapper", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  for (const name of ["test", "build:dev"]) {
    assert.match(
      pkg.scripts[name],
      /scripts\/dev-tasks\.sh/,
      `npm run ${name} must go through scripts/dev-tasks.sh`,
    );
  }
});

test("no pretest hook downloads browsers outside the wrapper", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // scripts/dev-tasks.sh runs `playwright install chromium` only on its
  // in-container path; a reintroduced pretest hook would download a
  // browser into whatever environment calls npm test, host included.
  assert.equal(
    "pretest" in pkg.scripts,
    false,
    "the pretest hook is gone; the browser install lives in scripts/dev-tasks.sh",
  );
});
