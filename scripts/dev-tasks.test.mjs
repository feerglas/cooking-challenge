// Behavioral coverage for scripts/dev-tasks.sh (TASK-9). The toolchain
// test guards the static facts — which npm scripts route through the
// wrapper, that no pretest hook exists; these tests execute the wrapper
// itself, with `vitest`, `playwright`, `drizzle-kit` and `docker`
// replaced by stubs that record their arguments and the order they ran
// in, so a wrong branch, a missing browser install, a skipped
// install-before-suite order, a forwarded argument, a swallowed failure
// or a bad refusal fails here instead of at runtime. No suite, no
// docker, no network.
//
// TASK-19 adds the database branches: db:migrate and db:generate run
// drizzle-kit directly inside the container — the first refusing early
// when DIRECT_URL is unset — and start a one-off dev container
// anywhere else, so no schema work ever runs on an untrusted host Node.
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
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "dev-tasks.sh");

// A fresh directory holding recording stubs for every command the wrapper
// may exec. Each stub appends its own name to `calls` — so a test can see
// the order the branches ran in — and writes its argv to <name>.argv.
// `failures` maps a stub name to the non-zero code it must exit with, so a
// test can prove the wrapper propagates failures instead of swallowing
// them; stubs absent from the map exit zero.
const stubSandbox = async (failures = {}) => {
  const dir = await mkdtemp(join(tmpdir(), "dev-tasks-test-"));
  for (const name of ["docker", "drizzle-kit", "vitest", "playwright"]) {
    const stub = join(dir, name);
    const code = failures[name] ?? 0;
    await writeFile(
      stub,
      [
        "#!/bin/sh",
        `printf '%s\\n' "\$(basename "\$0")" >> "\$(dirname "\$0")/calls"`,
        `printf '%s\\n' "\$@" > "\$0.argv"`,
        `exit ${code}`,
      ].join("\n"),
    );
    await chmod(stub, 0o755);
  }
  return dir;
};

const argvOf = async (dir, name) =>
  (await readFile(join(dir, `${name}.argv`), "utf8"))
    .split("\n")
    .filter((line) => line !== "");

const callsOf = async (dir) =>
  (await readFile(join(dir, "calls"), "utf8"))
    .split("\n")
    .filter((line) => line !== "");

// Spawns the wrapper inside the stubbed sandbox. The marker is stated per
// case because this test itself runs inside the dev container, where the
// real marker is always set: only the child's environment decides.
// `directUrl` states DIRECT_URL per case for the same reason — the dev
// service exports it (TASK-19), so the db:migrate branches must not
// depend on whichever ambient value this run happens to carry.
const spawn = (dir, { marker = false, directUrl = null } = {}, ...args) => {
  const env = {
    ...process.env,
    PATH: `${dir}:${process.env.PATH ?? ""}`,
  };
  if (marker) env.DEV_CONTAINER = "1";
  else delete env.DEV_CONTAINER;
  if (directUrl === null) delete env.DIRECT_URL;
  else env.DIRECT_URL = directUrl;
  return execFileP("sh", [SCRIPT, ...args], { env });
};

test("dev-tasks.sh rejects an unknown task with usage", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, {}, "bogus"), (err) => {
    assert.equal(err.code, 2);
    assert.match(String(err.stderr), /usage:/);
    return true;
  });
  // Nothing may run for a task the wrapper does not know.
  for (const name of ["docker", "drizzle-kit", "vitest", "playwright"]) {
    await assert.rejects(argvOf(dir, name), /ENOENT/);
  }
});

test("inside the container, test installs the browser then runs the suite", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "test");
  assert.deepEqual(await argvOf(dir, "playwright"), ["install", "chromium"]);
  assert.deepEqual(await argvOf(dir, "vitest"), ["run"]);
  // The install must happen before the suite, and no nested container.
  assert.deepEqual(await callsOf(dir), ["playwright", "vitest"]);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, test forwards extra arguments to the suite", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "test", "--changed");
  assert.deepEqual(await argvOf(dir, "vitest"), ["run", "--changed"]);
});

test("outside the container, test runs in a one-off dev container and nothing local", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "test");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "test",
    "--",
  ]);
  // Outside the container nothing may run locally: no suite, no browser
  // download on the host.
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("outside the container, extra arguments reach the container's npm test", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "test", "--changed");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "test",
    "--",
    "--changed",
  ]);
});

test("outside the container, build:dev builds the image with compose", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "build:dev");
  assert.deepEqual(await argvOf(dir, "docker"), ["compose", "build", "dev"]);
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("inside the container, build:dev refuses and exits non-zero", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: true }, "build:dev"), (err) => {
    assert.equal(err.code, 1);
    assert.match(String(err.stderr), /cannot build itself/);
    return true;
  });
  // Nothing runs in a refusal: no compose call, nothing local.
  await assert.rejects(callsOf(dir), /ENOENT/);
});

test("inside the container, a failed browser install stops the suite from running", async (t) => {
  const dir = await stubSandbox({ playwright: 3 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: true }, "test"), (err) => {
    assert.equal(err.code, 3);
    return true;
  });
  // The suite must not start after a failed install: this is the guard
  // the pretest hook used to provide.
  assert.deepEqual(await callsOf(dir), ["playwright"]);
  await assert.rejects(argvOf(dir, "vitest"), /ENOENT/);
});

test("inside the container, the wrapper exits with the suite's failure", async (t) => {
  const dir = await stubSandbox({ vitest: 7 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: true }, "test"), (err) => {
    assert.equal(err.code, 7);
    return true;
  });
  assert.deepEqual(await callsOf(dir), ["playwright", "vitest"]);
});

test("outside the container, the wrapper exits with the container's failure", async (t) => {
  const dir = await stubSandbox({ docker: 5 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: false }, "test"), (err) => {
    assert.equal(err.code, 5);
    return true;
  });
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("inside the container, db:migrate refuses early when DIRECT_URL is unset", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(dir, { marker: true, directUrl: null }, "db:migrate"),
    (err) => {
      assert.equal(err.code, 1);
      // The refusal names the variable and where it comes from, so a
      // stranger can fix it without reading the script.
      assert.match(String(err.stderr), /DIRECT_URL/);
      assert.match(String(err.stderr), /\.env\.example/);
      return true;
    },
  );
  // Nothing may run in a refusal: no drizzle-kit, no nested container.
  await assert.rejects(callsOf(dir), /ENOENT/);
});

test("inside the container, db:migrate runs drizzle-kit migrate against DIRECT_URL", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(
    dir,
    { marker: true, directUrl: "postgres://example.invalid/db" },
    "db:migrate",
  );
  assert.deepEqual(await argvOf(dir, "drizzle-kit"), ["migrate"]);
  // No nested container inside the dev container.
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, db:generate runs drizzle-kit generate", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "db:generate", "--name", "second");
  assert.deepEqual(await argvOf(dir, "drizzle-kit"), [
    "generate",
    "--name",
    "second",
  ]);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, the wrapper exits with drizzle-kit's failure", async (t) => {
  const dir = await stubSandbox({ "drizzle-kit": 4 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(
      dir,
      { marker: true, directUrl: "postgres://example.invalid/db" },
      "db:migrate",
    ),
    (err) => {
      assert.equal(err.code, 4);
      return true;
    },
  );
  assert.deepEqual(await callsOf(dir), ["drizzle-kit"]);
});

test("outside the container, db:migrate runs in a one-off dev container", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "db:migrate");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "run",
    "db:migrate",
    "--",
  ]);
  // Nothing may run on the host's untrusted Node.
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("outside the container, db:generate routes the same way and forwards arguments", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "db:generate", "--name", "second");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "run",
    "db:generate",
    "--",
    "--name",
    "second",
  ]);
});

test("outside the container, the wrapper exits with the db container's failure", async (t) => {
  const dir = await stubSandbox({ docker: 6 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: false }, "db:migrate"), (err) => {
    assert.equal(err.code, 6);
    return true;
  });
  assert.deepEqual(await callsOf(dir), ["docker"]);
});
