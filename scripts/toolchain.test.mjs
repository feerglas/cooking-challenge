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
// TASK-18 adds the database facts: the compose db service pins the same
// PostgreSQL 17 that Neon runs, keeps its data on a named volume, checks
// readiness with pg_isready and publishes its port on loopback only, and
// .env.example carries the four environment variables with the Compose
// service name as the database host — localhost would not connect, since
// every application command runs in a container (decision-2).
//
// TASK-19 adds the schema facts: the database stack decision-1 names is
// pinned in package.json, the committed migrations live in drizzle/ and
// stay committed, drizzle-kit connects through DIRECT_URL the record
// reserves for it, the dev service passes .env.local into the container
// for the tools that do not read it themselves, and ESLint keeps the
// driver and the ORM importable only inside src/db, so no query can
// appear outside the data-access module.
//
// TASK-22 adds the hosted-migration facts: the Vercel CLI is an exact
// dev dependency, the dev service keeps the CLI's auth state on the
// named vercel-cli volume so a one-time login survives one-off
// containers, and .vercel — the committed link identity — stays out of
// .gitignore while the two hosted env files stay ignored by .env*.
//
// Run inside the dev container:
//   docker compose run --rm dev node --test scripts/

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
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

test("test, build:dev and database scripts route through the dev-tasks wrapper", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  for (const name of [
    "test",
    "build:dev",
    "db:migrate",
    "db:generate",
    "db:migrate:preview",
    "db:migrate:prod",
    "env:pull:preview",
    "env:pull:prod",
  ]) {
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

test("the compose db service pins Postgres 17 with a volume and a healthcheck", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  const lines = compose.split("\n");
  const start = lines.findIndex((line) => line === "  db:");
  assert.ok(start !== -1, "compose.yaml has no db: service");
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) break;
    block.push(line);
  }
  // decision-1 pins PostgreSQL 17 for Neon and the local image alike, so a
  // drifted tag would make local development behave unlike the hosted
  // database it is meant to rehearse.
  assert.ok(
    block.some((line) => line.trim() === "image: postgres:17-alpine"),
    "the db service must pin postgres:17-alpine",
  );
  // A named volume keeps the data across container recreation, and a
  // healthcheck makes `docker compose up -d db` prove readiness, not just
  // that a process is running.
  assert.ok(
    block.some((line) => line.trim().startsWith("- db-data:")),
    "the db service must keep its data on the named db-data volume",
  );
  assert.ok(
    block.some((line) => line.trim() === "healthcheck:"),
    "the db service must define a healthcheck",
  );
  assert.ok(
    block.some((line) => line.includes("pg_isready")),
    "the db healthcheck must use pg_isready",
  );
  // The port is published on loopback only, like the board: a database
  // with a development password belongs to this machine, not the network.
  assert.ok(
    block.some((line) => line.trim() === '- "127.0.0.1:5432:5432"'),
    "the db port must be published on 127.0.0.1 only",
  );
});

test("compose declares the db-data volume the db service mounts", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  // The db service mounts db-data, so the top-level volumes: key must
  // declare it, or docker compose fails to start the service at all.
  assert.ok(
    compose.split("\n").some((line) => line === "  db-data:"),
    "compose.yaml must declare the db-data volume",
  );
});

test(".env.example carries the four variables with working local values", async () => {
  const env = await readFile(join(ROOT, ".env.example"), "utf8");
  const values = Object.fromEntries(
    env
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "" && !line.startsWith("#"))
      .map((line) => {
        const at = line.indexOf("=");
        return [line.slice(0, at), line.slice(at + 1)];
      }),
  );
  assert.deepEqual(Object.keys(values).sort(), [
    "DATABASE_URL",
    "DIRECT_URL",
    "RATE_LIMIT_SALT",
    "SITE_URL",
  ]);
  // The application reads these inside the dev container, where the
  // database is reachable only under its Compose service name; a
  // localhost value would connect nowhere.
  for (const name of ["DATABASE_URL", "DIRECT_URL"]) {
    assert.equal(
      values[name],
      "postgres://postgres:postgres@db:5432/cooking_challenge",
      `${name} must point at the compose db service`,
    );
  }
  assert.equal(values.SITE_URL, "http://localhost:3000");
  // A committed salt is a placeholder by definition: the hosted secret
  // lives only in Vercel.
  assert.equal(values.RATE_LIMIT_SALT, "local-development-salt");
});

test(".env.local stays ignored while .env.example stays committed", async () => {
  const gitignore = await readFile(join(ROOT, ".gitignore"), "utf8");
  // Local values carry the real salt and connection strings; the ignore
  // pattern plus its exception is what keeps them out of git while the
  // template ships.
  assert.ok(gitignore.includes(".env*"));
  assert.ok(gitignore.includes("!.env.example"));
});

test("package.json pins the database stack decision-1 names", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // Names, not versions: the versions churn under the settle window, but
  // the driver choice does not — postgres-js through drizzle-orm is the
  // record's pinned stack, and drizzle-kit owns schema-to-SQL.
  assert.ok(
    pkg.dependencies["drizzle-orm"],
    "drizzle-orm must be a runtime dependency",
  );
  assert.ok(
    pkg.dependencies["postgres"],
    "postgres (postgres-js) must be the pinned driver",
  );
  assert.ok(
    pkg.devDependencies["drizzle-kit"],
    "drizzle-kit must be a dev dependency: it runs migrations, not the app",
  );
});

test("the committed migrations exist under drizzle/ and stay committed", async () => {
  const files = await readdir(join(ROOT, "drizzle"));
  // The migration SQL is the committed contract the pre-release step
  // applies; the journal is what makes a second run a no-op (AC #2).
  assert.ok(
    files.some((file) => file.endsWith(".sql")),
    "drizzle/ must carry the migration SQL",
  );
  assert.ok(
    files.includes("_journal.json") || files.includes("meta"),
    "drizzle/ must carry drizzle-kit's migration journal",
  );
  const gitignore = await readFile(join(ROOT, ".gitignore"), "utf8");
  assert.ok(!gitignore.includes("drizzle"));
  const journal = JSON.parse(
    await readFile(join(ROOT, "drizzle/meta/_journal.json"), "utf8"),
  );
  assert.ok(journal.entries.length >= 1, "the journal must list a migration");
});

test("drizzle.config.ts points drizzle-kit at DIRECT_URL, src/db/schema.ts and drizzle/", async () => {
  const config = await readFile(join(ROOT, "drizzle.config.ts"), "utf8");
  // decision-1: migrations run against the unpooled DIRECT_URL, never
  // the app's pooled DATABASE_URL, and the schema they come from lives
  // in src/db/.
  assert.ok(config.includes("process.env.DIRECT_URL"));
  assert.ok(config.includes("./src/db/schema.ts"));
  assert.ok(config.includes("./drizzle"));
});

test("the compose dev service passes .env.local into the container", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  // Next.js loads .env.local itself; vitest and drizzle-kit do not, so
  // the dev service exports it. required: false keeps a clean clone
  // without the file bootable, so the pin covers both facts.
  assert.ok(compose.includes("env_file:"));
  assert.match(compose, /path: \.env\.local/);
  assert.match(compose, /required: false/);
});

test("the Vercel CLI is an exact dev dependency", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // TASK-22: the pulls run through the pinned toolchain like every
  // other command, never a host-global install, and the settle window
  // resolved this exact version — a caret or tilde would drift on the
  // next install instead of moving deliberately.
  assert.ok(
    pkg.devDependencies.vercel,
    "vercel must be a dev dependency: it pulls variables, the app never runs it",
  );
  assert.match(pkg.devDependencies.vercel, /^\d+\.\d+\.\d+$/);
});

test("the compose dev service keeps the Vercel CLI's auth state on a named volume", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  const lines = compose.split("\n");
  const start = lines.findIndex((line) => line === "  dev:");
  assert.ok(start !== -1, "compose.yaml has no dev: service");
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) break;
    block.push(line);
  }
  // A one-time `vercel login` is only one-time if one-off containers —
  // every pull and hosted migration runs in one — still see the auth
  // state, so it lives on the vercel-cli volume at the XDG data path
  // the CLI writes to.
  assert.ok(
    block.some(
      (line) =>
        line.trim() === "- vercel-cli:/root/.local/share/com.vercel.cli",
    ),
    "the dev service must mount the vercel-cli volume at the CLI's data path",
  );
  // The dev service mounts vercel-cli, so the top-level volumes: key
  // must declare it, or docker compose fails to start the service.
  assert.ok(
    compose.split("\n").some((line) => line === "  vercel-cli:"),
    "compose.yaml must declare the vercel-cli volume",
  );
});

test(".vercel stays committable while the hosted env files stay ignored", async () => {
  const gitignore = await readFile(join(ROOT, ".gitignore"), "utf8");
  // The one-time `vercel link` writes .vercel/project.json — project
  // identity only, no credentials — and a fresh clone keeps the pull
  // path only if that file is committed. The two hosted files carry
  // real connection strings and the salt, and the .env* rule already
  // ignores them while !.env.example keeps the template shippable.
  assert.ok(
    !gitignore.includes(".vercel"),
    ".vercel must stay out of .gitignore so the link identity is committed",
  );
  assert.ok(gitignore.includes(".env*"));
  assert.ok(gitignore.includes("!.env.example"));
});

test("eslint keeps the database driver and ORM inside src/db", async () => {
  const eslint = await readFile(join(ROOT, "eslint.config.mjs"), "utf8");
  // TASK-19 AC #5: every table is reached through the one data-access
  // module. The restriction is what makes a stray import fail lint
  // instead of review, so a silent removal of the rule fails here.
  assert.ok(eslint.includes("no-restricted-imports"));
  assert.ok(eslint.includes("drizzle-orm"));
  assert.ok(eslint.includes("postgres"));
});
