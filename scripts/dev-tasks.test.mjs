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
// TASK-20 adds db:seed: inside the container it runs the TypeScript
// seed CLI through the pinned tsx runner, and anywhere else it starts a
// one-off dev container like the other database commands.
//
// TASK-22 adds the hosted branches: db:migrate:preview and
// db:migrate:prod take DIRECT_URL from their own env file alone —
// refusing when the file is missing or lacks DIRECT_URL, never
// falling back to the ambient local value the dev service exports —
// and env:pull:preview / env:pull:prod run the Vercel CLI with the
// environment and file their npm names promise.
//
// TASK-23 scopes the pulls to the vercel service: outside the
// container they start a one-off vercel container, not a dev one, and
// inside the plain dev service they refuse naming the vercel service —
// only the VERCEL_CONTAINER marker lets the CLI run.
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
// the order the branches ran in — writes its argv to <name>.argv and the
// DIRECT_URL it received to <name>.direct-url, so the hosted migrate
// branches can prove which connection string reached drizzle-kit.
// `failures` maps a stub name to the non-zero code it must exit with, so a
// test can prove the wrapper propagates failures instead of swallowing
// them; stubs absent from the map exit zero.
const stubSandbox = async (failures = {}) => {
  const dir = await mkdtemp(join(tmpdir(), "dev-tasks-test-"));
  for (const name of [
    "docker",
    "drizzle-kit",
    "tsx",
    "vitest",
    "playwright",
    "vercel",
  ]) {
    const stub = join(dir, name);
    const code = failures[name] ?? 0;
    await writeFile(
      stub,
      [
        "#!/bin/sh",
        `printf '%s\\n' "\$(basename "\$0")" >> "\$(dirname "\$0")/calls"`,
        `printf '%s\\n' "\$@" >> "\$0.argv"`,
        `printf '%s\\n' "\${DIRECT_URL:-}" > "\$0.direct-url"`,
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

const directUrlOf = async (dir, name) =>
  (await readFile(join(dir, `${name}.direct-url`), "utf8"))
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
// depend on whichever ambient value this run happens to carry — and the
// hosted branches must override it from their own file (TASK-22). `cwd`
// decides where the hosted branches look for their env file; the TASK-22
// cases state it so they read fixtures in the sandbox, never a stray
// file at the repository root. `vercelMarker` states the VERCEL_CONTAINER
// marker TASK-23 adds: the vercel service sets it, the plain dev service
// does not, so the env-pull branches must not depend on whichever
// ambient value this run happens to carry.
const spawn = (
  dir,
  {
    marker = false,
    vercelMarker = false,
    directUrl = null,
    databaseUrl = undefined,
    cwd = null,
  } = {},
  ...args
) => {
  const env = {
    ...process.env,
    PATH: `${dir}:${process.env.PATH ?? ""}`,
  };
  if (marker) env.DEV_CONTAINER = "1";
  else delete env.DEV_CONTAINER;
  if (vercelMarker) env.VERCEL_CONTAINER = "1";
  else delete env.VERCEL_CONTAINER;
  if (directUrl === null) delete env.DIRECT_URL;
  else env.DIRECT_URL = directUrl;
  if (databaseUrl === undefined) {
    // Leave DATABASE_URL as the ambient value.
  } else if (databaseUrl === null) delete env.DATABASE_URL;
  else env.DATABASE_URL = databaseUrl;
  return execFileP("sh", [SCRIPT, ...args], { env, cwd: cwd ?? undefined });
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
  for (const name of [
    "docker",
    "drizzle-kit",
    "tsx",
    "vitest",
    "playwright",
    "vercel",
  ]) {
    await assert.rejects(argvOf(dir, name), /ENOENT/);
  }
});

test("inside the container, test runs the node project and does not install a browser", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // CI reaches its own Postgres on localhost. That host is not the
  // development service, so the suite is allowed to run.
  await spawn(
    dir,
    {
      marker: true,
      databaseUrl:
        "postgres://postgres:postgres@localhost:5432/cooking_challenge",
    },
    "test",
  );
  assert.deepEqual(await argvOf(dir, "vitest"), ["run", "--project", "node"]);
  assert.deepEqual(await callsOf(dir), ["vitest"]);
  await assert.rejects(argvOf(dir, "playwright"), /ENOENT/);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, test refuses the development database", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(
      dir,
      {
        marker: true,
        databaseUrl: "postgres://postgres:postgres@db:5432/cooking_challenge",
      },
      "test",
    ),
    (err) => {
      assert.match(String(err.stderr), /development database/);
      return true;
    },
  );
  await assert.rejects(argvOf(dir, "vitest"), /ENOENT/);
});

test("inside the container, test forwards extra arguments to the suite", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(
    dir,
    {
      marker: true,
      databaseUrl:
        "postgres://postgres:postgres@test-db:5432/cooking_challenge",
    },
    "test",
    "--changed",
  );
  assert.deepEqual(await argvOf(dir, "vitest"), [
    "run",
    "--project",
    "node",
    "--changed",
  ]);
});

test("outside the container, test runs in a one-off dev container and nothing local", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "test");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "--profile",
    "test",
    "up",
    "-d",
    "--wait",
    "test-db",
    "compose",
    "run",
    "--rm",
    "-e",
    "DATABASE_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge",
    "-e",
    "DIRECT_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge",
    "dev",
    "npm",
    "test",
    "--",
    "compose",
    "--profile",
    "test",
    "rm",
    "-sf",
    "test-db",
  ]);
  // Outside the container nothing may run locally: no suite, no browser
  // download on the host. The three docker calls start test-db, run the
  // suite, and remove test-db.
  assert.deepEqual(await callsOf(dir), ["docker", "docker", "docker"]);
});

test("outside the container, extra arguments reach the container's npm test", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "test", "--changed");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "--profile",
    "test",
    "up",
    "-d",
    "--wait",
    "test-db",
    "compose",
    "run",
    "--rm",
    "-e",
    "DATABASE_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge",
    "-e",
    "DIRECT_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge",
    "dev",
    "npm",
    "test",
    "--",
    "--changed",
    "compose",
    "--profile",
    "test",
    "rm",
    "-sf",
    "test-db",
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

test("inside the container, the wrapper exits with the suite's failure", async (t) => {
  const dir = await stubSandbox({ vitest: 7 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(
      dir,
      {
        marker: true,
        databaseUrl:
          "postgres://postgres:postgres@localhost:5432/cooking_challenge",
      },
      "test",
    ),
    (err) => {
      assert.equal(err.code, 7);
      return true;
    },
  );
  assert.deepEqual(await callsOf(dir), ["vitest"]);
});

test("outside the container, the wrapper exits with the container's failure", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // Starting and removing test-db succeed. Only the suite container fails,
  // and that status is the wrapper's status.
  await writeFile(
    join(dir, "docker"),
    [
      "#!/bin/sh",
      `printf '%s\\n' "$(basename "$0")" >> "$(dirname "$0")/calls"`,
      `printf '%s\\n' "$@" >> "$0.argv"`,
      'case " $* " in',
      '  *" run "*) exit 5 ;;',
      "esac",
      "exit 0",
    ].join("\n"),
  );
  await chmod(join(dir, "docker"), 0o755);
  await assert.rejects(spawn(dir, { marker: false }, "test"), (err) => {
    assert.equal(err.code, 5);
    return true;
  });
  assert.deepEqual(await callsOf(dir), ["docker", "docker", "docker"]);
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

test("inside the container, db:seed runs the seed CLI through tsx", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: true }, "db:seed");
  assert.deepEqual(await argvOf(dir, "tsx"), ["scripts/seed.ts"]);
  // No nested container inside the dev container.
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, the wrapper exits with the seed CLI's failure", async (t) => {
  const dir = await stubSandbox({ tsx: 3 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(spawn(dir, { marker: true }, "db:seed"), (err) => {
    assert.equal(err.code, 3);
    return true;
  });
  assert.deepEqual(await callsOf(dir), ["tsx"]);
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

test("outside the container, db:seed runs in a one-off dev container", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false }, "db:seed");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "run",
    "db:seed",
    "--",
  ]);
  // Nothing may run on the host's untrusted Node.
  assert.deepEqual(await callsOf(dir), ["docker"]);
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

test("inside the container, db:migrate:preview refuses when .env.preview is missing", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(
      dir,
      { marker: true, directUrl: "postgres://ambient.invalid/db", cwd: dir },
      "db:migrate:preview",
    ),
    (err) => {
      assert.equal(err.code, 1);
      // The refusal names the missing file and the pull that writes
      // it, so a stranger can fix it without reading the script.
      assert.match(String(err.stderr), /\.env\.preview/);
      assert.match(String(err.stderr), /env:pull:preview/);
      return true;
    },
  );
  // Nothing may run in a refusal: no drizzle-kit, no nested container.
  await assert.rejects(callsOf(dir), /ENOENT/);
});

test("inside the container, db:migrate:prod refuses when .env.prod is missing", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(
      dir,
      { marker: true, directUrl: "postgres://ambient.invalid/db", cwd: dir },
      "db:migrate:prod",
    ),
    (err) => {
      assert.equal(err.code, 1);
      assert.match(String(err.stderr), /\.env\.prod/);
      assert.match(String(err.stderr), /env:pull:prod/);
      return true;
    },
  );
  await assert.rejects(callsOf(dir), /ENOENT/);
});

test("inside the container, db:migrate:preview refuses when .env.preview lacks DIRECT_URL and never falls back", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // A partial file — a pull that could not return a Secret value, or a
  // partial hand-copy — must not quietly migrate the database the
  // ambient local DIRECT_URL points at.
  await writeFile(
    join(dir, ".env.preview"),
    'DATABASE_URL="postgres://example.invalid/preview"\n',
  );
  await assert.rejects(
    spawn(
      dir,
      { marker: true, directUrl: "postgres://ambient.invalid/db", cwd: dir },
      "db:migrate:preview",
    ),
    (err) => {
      assert.equal(err.code, 1);
      // The refusal names the variable and the file it insists on.
      assert.match(String(err.stderr), /DIRECT_URL/);
      assert.match(String(err.stderr), /\.env\.preview/);
      return true;
    },
  );
  // No drizzle-kit: the local database cannot be migrated by accident.
  await assert.rejects(argvOf(dir, "drizzle-kit"), /ENOENT/);
});

test("inside the container, db:migrate:preview migrates with DIRECT_URL from .env.preview alone", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // vercel env pull quotes every value; the ambient DIRECT_URL is the
  // local one the dev service exports, and it must be overridden.
  await writeFile(
    join(dir, ".env.preview"),
    [
      'DATABASE_URL="postgres://example.invalid/preview"',
      'DIRECT_URL="postgres://file.invalid/preview"',
      'SITE_URL="https://preview.example.invalid"',
      'RATE_LIMIT_SALT="preview-salt"',
      "",
    ].join("\n"),
  );
  await spawn(
    dir,
    { marker: true, directUrl: "postgres://ambient.invalid/db", cwd: dir },
    "db:migrate:preview",
  );
  assert.deepEqual(await argvOf(dir, "drizzle-kit"), ["migrate"]);
  assert.deepEqual(await directUrlOf(dir, "drizzle-kit"), [
    "postgres://file.invalid/preview",
  ]);
  // No nested container inside the dev container.
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the container, db:migrate:prod takes DIRECT_URL from a bare .env.prod line", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // The hand-copied fallback follows .env.example's format: unquoted.
  await writeFile(
    join(dir, ".env.prod"),
    [
      "DATABASE_URL=postgres://example.invalid/prod",
      "DIRECT_URL=postgres://file.invalid/prod",
      "SITE_URL=https://prod.example.invalid",
      "RATE_LIMIT_SALT=prod-salt",
      "",
    ].join("\n"),
  );
  await spawn(
    dir,
    { marker: true, directUrl: "postgres://ambient.invalid/db", cwd: dir },
    "db:migrate:prod",
  );
  assert.deepEqual(await argvOf(dir, "drizzle-kit"), ["migrate"]);
  assert.deepEqual(await directUrlOf(dir, "drizzle-kit"), [
    "postgres://file.invalid/prod",
  ]);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("outside the container, db:migrate:preview runs in a one-off dev container", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false, cwd: dir }, "db:migrate:preview");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "run",
    "db:migrate:preview",
    "--",
  ]);
  // Nothing may run on the host's untrusted Node.
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("outside the container, db:migrate:prod routes the same way", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false, cwd: dir }, "db:migrate:prod");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "dev",
    "npm",
    "run",
    "db:migrate:prod",
    "--",
  ]);
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("inside the vercel service, env:pull:preview writes .env.preview from the preview environment", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(
    dir,
    { marker: true, vercelMarker: true, cwd: dir },
    "env:pull:preview",
  );
  assert.deepEqual(await argvOf(dir, "vercel"), [
    "env",
    "pull",
    ".env.preview",
    "--environment=preview",
    "--yes",
  ]);
  // The CLI runs inside the container, not through a nested one.
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the vercel service, env:pull:prod writes .env.prod from the production environment", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(
    dir,
    { marker: true, vercelMarker: true, cwd: dir },
    "env:pull:prod",
  );
  assert.deepEqual(await argvOf(dir, "vercel"), [
    "env",
    "pull",
    ".env.prod",
    "--environment=production",
    "--yes",
  ]);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("inside the plain dev service, an env pull refuses naming the vercel service", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  // TASK-23: the dev service carries no Vercel login state, so the
  // wrapper refuses on the missing VERCEL_CONTAINER marker instead of
  // letting the CLI fail on a token it cannot see.
  await assert.rejects(
    spawn(dir, { marker: true, cwd: dir }, "env:pull:preview"),
    (err) => {
      assert.equal(err.code, 1);
      assert.match(String(err.stderr), /vercel service/);
      return true;
    },
  );
  // Nothing may run: neither the CLI nor a nested container.
  await assert.rejects(argvOf(dir, "vercel"), /ENOENT/);
  await assert.rejects(argvOf(dir, "docker"), /ENOENT/);
});

test("outside the container, env:pull:preview runs in a one-off vercel container", async (t) => {
  const dir = await stubSandbox();
  t.after(() => rm(dir, { recursive: true, force: true }));
  await spawn(dir, { marker: false, cwd: dir }, "env:pull:preview");
  assert.deepEqual(await argvOf(dir, "docker"), [
    "compose",
    "run",
    "--rm",
    "vercel",
    "npm",
    "run",
    "env:pull:preview",
    "--",
  ]);
  assert.deepEqual(await callsOf(dir), ["docker"]);
});

test("inside the vercel service, the wrapper exits with vercel's failure", async (t) => {
  const dir = await stubSandbox({ vercel: 8 });
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(
    spawn(dir, { marker: true, vercelMarker: true, cwd: dir }, "env:pull:prod"),
    (err) => {
      assert.equal(err.code, 8);
      return true;
    },
  );
  assert.deepEqual(await callsOf(dir), ["vercel"]);
});
