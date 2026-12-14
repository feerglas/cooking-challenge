// Behavioral coverage for scripts/dev-server.sh (TASK-7). The toolchain
// test guards the static facts — which npm scripts route through the
// wrapper, which marker the compose service sets; these tests execute the
// wrapper itself, with `next`, `storybook` and `docker` replaced by stubs
// that record their arguments, so a wrong port, bind flag, branch,
// forwarded argument or bad mode fails here instead of at runtime.
// No server, no docker, no network.
//
// Run inside the dev container:
//   docker compose run --rm dev node --test scripts/

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileP = promisify(execFile);
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "dev-server.sh");

// A fresh directory holding recording stubs for every command the wrapper
// may exec. Each stub writes its argv to <name>.argv beside itself, so a
// test can see which branch ran and what it ran.
const stubSandbox = async () => {
  const dir = await mkdtemp(join(tmpdir(), "dev-server-test-"));
  for (const name of ["next", "storybook", "docker"]) {
    const stub = join(dir, name);
    await writeFile(stub, '#!/bin/sh\nprintf \'%s\\n\' "$@" > "$0.argv"\n');
    await chmod(stub, 0o755);
  }
  return dir;
};

const argvOf = async (dir, name) =>
  (await readFile(join(dir, `${name}.argv`), "utf8"))
    .split("\n")
    .filter((line) => line !== "");

// Spawns the wrapper inside the stubbed sandbox. The marker is stated per
// case because this test itself runs inside the dev container, where the
// real marker is always set: only the child's environment decides.
const spawn = (dir, { marker = false } = {}, ...args) => {
  const env = {
    ...process.env,
    PATH: `${dir}:${process.env.PATH ?? ""}`,
  };
  if (marker) env.DEV_CONTAINER = "1";
  else delete env.DEV_CONTAINER;
  return execFileP("sh", [SCRIPT, ...args], { env });
};

test("dev-server.sh rejects an unknown server with usage", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, {}, "bogus"), (err) => {
    assert.equal(err.code, 2);
    assert.match(String(err.stderr), /usage:/);
    return true;
  });
  // Nothing may start for a mode the wrapper does not know.
  for (const name of ["next", "storybook", "docker"]) {
    await assert.rejects(argvOf(dir, name), /ENOENT/);
  }
});

test("inside the container, dev runs the bare next command with forwarded arguments", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "dev", "--turbopack");
  assert.deepEqual(await argvOf(dir, "next"), ["dev", "--turbopack"]);
  // The marker branch must not nest a docker call.
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, storybook runs the bare command with forwarded arguments", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "storybook", "--quiet");
  assert.deepEqual(await argvOf(dir, "storybook"), [
    "dev",
    "-p",
    "6006",
    "--quiet",
  ]);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("outside the container, dev runs in a one-off container with port 3000 published", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "dev", "--turbopack");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "-p",
    "3000:3000",
    "dev",
    "npm",
    "run",
    "dev",
    "--",
    "-H",
    "0.0.0.0",
    "--turbopack",
  ]);
  // Outside the container the wrapper must not start the server itself.
  await assert.rejects(argvOf(dir, "next"), /ENOENT/);
});

test("outside the container, storybook runs in a one-off container with port 6006 published", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "storybook", "--quiet");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "-p",
    "6006:6006",
    "dev",
    "npm",
    "run",
    "storybook",
    "--",
    "--host",
    "0.0.0.0",
    "--quiet",
  ]);
  await assert.rejects(argvOf(dir, "storybook"), /ENOENT/);
});
