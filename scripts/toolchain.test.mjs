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
// dev dependency, the CLI's auth state keeps a one-time login alive
// across one-off containers on the named vercel-cli volume, and
// .vercel — the committed link identity — stays out of .gitignore
// while the two hosted env files stay ignored by .env*.
//
// TASK-23 scopes that volume to the run-only vercel service: the dev
// service mounts none of it — no test, build or unrelated command in a
// dev container can read the CLI's token — while the vercel service
// mounts it with the markers the wrapper routes on and a profile that
// keeps bare `docker compose up -d` from ever starting it.
//
// TASK-26 adds the CI workflow facts: it runs on pull requests and pushes to
// main, installs with npm ci and the Node version from .nvmrc under the
// committed .npmrc, provides PostgreSQL 17 as a service container for the
// data-access tests, and runs format:check, lint, typecheck, tests and build.
//
// TASK-27 adds the hosted-seed facts: the same workflow seeds the preview
// branch on pull requests through PREVIEW_DATABASE_URL and main on pushes
// through PROD_DATABASE_URL, running the unchanged npm run db:seed without
// DIRECT_URL, env files or cross-secret fallback, and never during a Vercel
// build.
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
    "db:seed",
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
  // `npm test` does not download a browser. Chromium lives in the e2e
  // image. A reintroduced pretest hook would download one into whatever
  // environment calls npm test, host included.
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

test("tsx is an exact dev dependency for the seed CLI", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // TASK-20: npm run db:seed runs the TypeScript seed CLI through tsx
  // inside the dev container; declaring the runner directly keeps it
  // from depending on drizzle-kit's transitive copy through hoisting.
  assert.ok(pkg.devDependencies.tsx, "tsx must be a dev dependency");
  assert.match(pkg.devDependencies.tsx, /^\d+\.\d+\.\d+$/);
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

test("the vercel service alone mounts the Vercel CLI's auth volume", async () => {
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  const lines = compose.split("\n");
  const serviceBlock = (name) => {
    const start = lines.findIndex((line) => line === `  ${name}:`);
    assert.ok(start !== -1, `compose.yaml has no ${name}: service`);
    const block = [];
    for (const line of lines.slice(start + 1)) {
      if (line.trim() !== "" && line.length - line.trimStart().length <= 2)
        break;
      block.push(line);
    }
    return block;
  };
  // TASK-23: auth.json is a token with account-wide access, so it may
  // be mounted only where the Vercel CLI's authenticated commands run.
  // The dev service mounts no vercel-cli volume — npm test, next build
  // and every other dev-container run cannot read it — while the
  // run-only vercel service mounts it at the XDG data path the CLI
  // writes to, so a one-time login still survives one-off containers.
  assert.ok(
    !serviceBlock("dev").some(
      (line) =>
        line.trim() === "- vercel-cli:/root/.local/share/com.vercel.cli",
    ),
    "the dev service must not mount the vercel-cli volume",
  );
  const vercel = serviceBlock("vercel");
  assert.ok(
    vercel.some(
      (line) =>
        line.trim() === "- vercel-cli:/root/.local/share/com.vercel.cli",
    ),
    "the vercel service must mount the vercel-cli volume at the CLI's data path",
  );
  // Same image, same working directory, same repository mount as dev: the
  // service is the dev toolchain's second entry point, not a second
  // toolchain, so the Node pin and the committed link identity
  // (.vercel/repo.json) apply to it unchanged.
  assert.ok(
    vercel.some((line) => line.trim() === "image: dev-agents-dev:26.15.0"),
    "the vercel service reuses the dev image, so the Node pin applies",
  );
  assert.ok(
    vercel.some((line) => line.trim() === "working_dir: /workspace"),
    "the vercel service works inside the mounted repository",
  );
  assert.ok(
    vercel.some((line) => line.trim() === "- .:/workspace"),
    "the vercel service mounts the repository, so the link identity stays committable",
  );
  // The wrapper tells the two services apart by compose-set markers,
  // never a probe of the mounted path, so an env pull inside the plain
  // dev service refuses instead of failing on a missing token; and the
  // profile keeps the service out of bare `docker compose up -d` (the
  // board start) while `docker compose run --rm vercel …` still
  // reaches it without extra flags.
  assert.ok(
    vercel.some((line) => line.trim() === 'DEV_CONTAINER: "1"'),
    "the vercel service carries the DEV_CONTAINER marker like dev",
  );
  assert.ok(
    vercel.some((line) => line.trim() === 'VERCEL_CONTAINER: "1"'),
    "the vercel service carries the VERCEL_CONTAINER marker the wrapper gates pulls on",
  );
  assert.ok(
    vercel.some((line) => line.trim() === 'profiles: ["vercel"]'),
    "the vercel service declares the profile that keeps it out of bare up",
  );
  // Something still mounts vercel-cli, so the top-level volumes: key
  // must declare it, or docker compose fails to start the service.
  assert.ok(
    lines.some((line) => line === "  vercel-cli:"),
    "compose.yaml must declare the vercel-cli volume",
  );
});

test(".vercel stays committable while the hosted env files stay ignored", async () => {
  const gitignore = await readFile(join(ROOT, ".gitignore"), "utf8");
  // The one-time `vercel link` writes .vercel/repo.json — project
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

const readCiWorkflow = () =>
  readFile(join(ROOT, ".github/workflows/ci.yml"), "utf8");

test("the CI workflow runs on pull requests and on main", async () => {
  const workflow = await readCiWorkflow();
  // TASK-26 AC #1: every pull request is checked, and main is checked on
  // every push, so a merged change cannot break the default branch unseen.
  assert.match(workflow, /^on:\n(?: {2}.*\n)*? {2}pull_request:/m);
  assert.match(
    workflow,
    /^ {2}push:\n {4}branches:\n {6}- main$/m,
    "the workflow must also run on pushes to main",
  );
});

test("the CI workflow installs with npm ci on the .nvmrc Node pin", async () => {
  const workflow = await readCiWorkflow();
  // TASK-26 AC #3: npm ci runs at the repository root, where the committed
  // .npmrc (min-release-age=3) applies, on the Node version .nvmrc pins.
  // Actions are pinned to full commit SHAs, not moving major tags, so a
  // repointed tag cannot run unreviewed code in CI.
  assert.match(workflow, /uses:\s*actions\/checkout@[0-9a-f]{40}\b/);
  assert.match(workflow, /uses:\s*actions\/setup-node@[0-9a-f]{40}\b/);
  assert.match(workflow, /node-version-file:\s*\.nvmrc/);
  assert.match(workflow, /run:\s*npm ci\s*$/m);
  assert.doesNotMatch(
    workflow,
    /run:\s*npm (?:install|i)\b/,
    "CI must install from the lockfile with npm ci",
  );
});

test("the CI workflow provides Postgres 17 for the database tests", async () => {
  const workflow = await readCiWorkflow();
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line === "      postgres:");
  assert.ok(start !== -1, "the workflow has no postgres service");
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 6) break;
    block.push(line);
  }
  // TASK-26 AC #4: PostgreSQL 17 matches Compose and Neon (decision-1), a
  // healthcheck makes the job wait for readiness, and the port is published
  // on localhost for the tests that run as steps on the runner.
  assert.ok(
    block.some((line) => line.trim() === "image: postgres:17-alpine"),
    "the service must pin postgres:17-alpine",
  );
  assert.ok(
    block.some((line) => line.includes("pg_isready")),
    "the Postgres service must define a pg_isready healthcheck",
  );
  assert.ok(
    block.some((line) => line.includes("- 5432:5432")),
    "the Postgres port must be published to the runner",
  );
  assert.match(
    workflow,
    /DATABASE_URL: postgres:\/\/postgres:postgres@localhost:5432\/cooking_challenge/,
  );
  assert.match(
    workflow,
    /DIRECT_URL: postgres:\/\/postgres:postgres@localhost:5432\/cooking_challenge/,
  );
});

test("the CI workflow runs every required check", async () => {
  const workflow = await readCiWorkflow();
  // TASK-26 AC #2 and the Definition of Done: every gate has a step, and
  // DEV_CONTAINER tells scripts/dev-tasks.sh to run Vitest directly on the
  // runner instead of trying to nest a Docker Compose container.
  const commands = workflow.split("\n").map((line) => line.trim());
  for (const command of [
    "npm run format:check",
    "npm run lint",
    "npm run typecheck",
    "npm test",
    "node --test scripts/",
    "npm run build",
  ]) {
    assert.ok(
      commands.includes(`run: ${command}`),
      `the workflow must run ${command}`,
    );
  }
  assert.ok(commands.includes('DEV_CONTAINER: "1"'));
});

test("browser tests run in the e2e container and the runner does not install Playwright", async () => {
  const workflow = await readCiWorkflow();
  assert.doesNotMatch(workflow, /npx playwright install/);
  const browser = workflowJob(workflow, "browser");
  assert.match(browser, /run: sh scripts\/test-browser\.sh/);
  const script = await readFile(join(ROOT, "scripts/test-browser.sh"), "utf8");
  assert.match(script, /docker compose build --provenance=false dev/);
  assert.match(
    script,
    /docker compose --profile e2e build --provenance=false e2e/,
  );
  assert.match(script, /docker compose --profile e2e run --rm e2e/);
  assert.match(script, /--publish 127\.0\.0\.1:9323:9323/);
  assert.match(script, /--publish 127\.0\.0\.1:9324:9324/);
  const watch = await readFile(join(ROOT, "scripts/e2e-watch.sh"), "utf8");
  assert.match(watch, /--ui --ui-host=0\.0\.0\.0 --ui-port=9323/);
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.scripts["test:cli"], "sh scripts/test-browser.sh");
  assert.equal(pkg.scripts["test:watch"], "sh scripts/test-browser.sh watch");
  assert.equal(pkg.devDependencies["@playwright/test"], "1.66.0");
  const compose = await readFile(join(ROOT, "compose.yaml"), "utf8");
  assert.match(compose, /PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: "1"/);
  const lines = compose.split("\n");
  const start = lines.findIndex((line) => line === "  e2e-db:");
  assert.ok(start !== -1, "compose.yaml has no e2e-db service");
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) break;
    block.push(line);
  }
  assert.ok(block.some((line) => line.trim() === "image: postgres:17-alpine"));
  assert.ok(
    block.every((line) => !line.includes("5432:5432")),
    "the throwaway database must not publish a host port",
  );
  const testDb = lines.findIndex((line) => line === "  test-db:");
  assert.ok(testDb !== -1, "compose.yaml has no test-db service");
  const testBlock = [];
  for (const line of lines.slice(testDb + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) {
      break;
    }
    testBlock.push(line);
  }
  assert.ok(
    testBlock.some((line) => line.trim() === "image: postgres:17-alpine"),
  );
  assert.ok(
    testBlock.every(
      (line) => !line.includes("5432:5432") && !line.includes("db-data"),
    ),
    "the node-test database must not publish a port or use the development volume",
  );
  const dockerfile = await readFile(
    join(ROOT, "docker/dev/Dockerfile"),
    "utf8",
  );
  assert.match(dockerfile, /99-cooking-challenge-fonts\.conf/);
  assert.match(dockerfile, /Liberation Sans/);
});

const workflowJob = (workflow, name) => {
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line === `  ${name}:`);
  assert.ok(start !== -1, `the workflow has no ${name} job`);
  const block = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== "" && line.length - line.trimStart().length <= 2) {
      break;
    }
    block.push(line);
  }
  return block.join("\n");
};

const workflowSteps = (job) => {
  const steps = [];
  let current = null;
  for (const line of job.split("\n")) {
    if (line.startsWith("      - ")) {
      if (current) steps.push(current.join("\n"));
      current = [line];
    } else if (current && (line.trim() === "" || line.startsWith("        "))) {
      current.push(line);
    }
  }
  if (current) steps.push(current.join("\n"));
  return steps;
};

const trustedAssociations = ["OWNER", "MEMBER", "COLLABORATOR"]
  .map(
    (association) =>
      `github.event.pull_request.author_association == '${association}'`,
  )
  .join(" || ");
const sameRepository =
  "github.event.pull_request.head.repo.full_name == github.repository";
const strictPullRequestGuard = `github.event_name != 'pull_request' || (${sameRepository} && (${trustedAssociations}))`;
const checksPullRequestGuard = `github.event_name != 'pull_request' || (${sameRepository} && (${trustedAssociations} || github.event.pull_request.user.login == 'dependabot[bot]'))`;

const workflowNames = (workflow) => {
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line === "jobs:");
  return lines.slice(start + 1).flatMap((line) => {
    const match = /^ {2}([a-z0-9-]+):$/.exec(line);
    return match ? [match[1]] : [];
  });
};

const jobCondition = (job) => {
  const lines = job.split("\n");
  const start = lines.findIndex((line) => /^ {4}if:/.test(line));
  assert.ok(start !== -1, "the job has no if");
  const first = lines[start].replace(/^ {4}if:\s*/, "");
  if (!first.startsWith(">")) return first.trim();
  const parts = [];
  for (const line of lines.slice(start + 1)) {
    if (!line.startsWith("      ")) break;
    parts.push(line.trim());
  }
  return parts.join(" ");
};

const lookup = (path, scope) =>
  path.split(".").reduce((value, key) => value?.[key], scope);

// Enough of GitHub's expression language to judge the job guards: &&, ||,
// !, ==, !=, parentheses, strings and zero-argument calls.
const evaluateExpression = (source, scope) => {
  const text = source
    .replace(/\$\{\{\s*/, "")
    .replace(/\s*\}\}$/, "")
    .trim();
  let i = 0;
  const skip = () => {
    while (text[i] === " " || text[i] === "\n") i += 1;
  };
  const parseOr = () => {
    let left = parseAnd();
    skip();
    while (text.startsWith("||", i)) {
      i += 2;
      const right = parseAnd();
      left = Boolean(left) || Boolean(right);
      skip();
    }
    return left;
  };
  const parseAnd = () => {
    let left = parseUnary();
    skip();
    while (text.startsWith("&&", i)) {
      i += 2;
      const right = parseUnary();
      left = Boolean(left) && Boolean(right);
      skip();
    }
    return left;
  };
  const parseUnary = () => {
    skip();
    if (text[i] === "!") {
      i += 1;
      return !parseUnary();
    }
    if (text[i] === "(") {
      i += 1;
      const value = parseOr();
      skip();
      if (text[i] !== ")") throw new Error(`expected ) at ${i}`);
      i += 1;
      return value;
    }
    return parseComparison();
  };
  const parseComparison = () => {
    const left = parseAtom();
    skip();
    const op = text.startsWith("!=", i)
      ? "!="
      : text.startsWith("==", i)
        ? "=="
        : null;
    if (!op) return left;
    i += 2;
    const right = parseAtom();
    return op === "==" ? left === right : left !== right;
  };
  const parseAtom = () => {
    skip();
    if (text[i] === "'") {
      const end = text.indexOf("'", i + 1);
      if (end === -1) throw new Error("unterminated string");
      const value = text.slice(i + 1, end);
      i = end + 1;
      return value;
    }
    const match = /^[A-Za-z_][\w.]*/.exec(text.slice(i));
    if (!match) {
      throw new Error(`bad token at ${i}: ${text.slice(i, i + 24)}`);
    }
    i += match[0].length;
    skip();
    if (text[i] === "(") {
      i += 1;
      skip();
      if (text[i] !== ")") throw new Error("only zero-argument calls");
      i += 1;
      const fn = lookup(match[0], scope);
      if (typeof fn !== "function") {
        throw new Error(`${match[0]} is not a function`);
      }
      return fn();
    }
    const value = lookup(match[0], scope);
    if (value === undefined) throw new Error(`missing ${match[0]}`);
    return value;
  };
  const value = parseOr();
  skip();
  if (i !== text.length) throw new Error(`trailing ${text.slice(i)}`);
  return Boolean(value);
};

test("checks and hosted seeding keep the records exemption beside the trust guard", async () => {
  const workflow = await readCiWorkflow();
  assert.doesNotMatch(workflow, /^\s+paths(-ignore)?:/m);
  const scope = workflowJob(workflow, "scope");
  assert.match(scope, /fetch-depth: 0/);
  assert.match(scope, /kind=\$\(sh scripts\/ci-scope\.sh\)/);
  assert.match(
    workflow,
    /format\('CI PR \{0\} base \{1\}', github\.event\.number, github\.event\.pull_request\.base\.sha\)/,
  );
  const records =
    "!cancelled() && !(needs.scope.result == 'success' && needs.scope.outputs.kind == 'records')";
  for (const id of ["checks", "browser", "seed-catalogue"]) {
    const block = workflowJob(workflow, id);
    assert.match(block, /^    needs: scope$/m);
    const conditions = block.match(/^    if:.*$/gm);
    assert.equal(conditions?.length, 1, id);
    assert.ok(conditions[0].includes(records), id);
  }
  assert.ok(workflowJob(workflow, "checks").includes(checksPullRequestGuard));
  assert.ok(workflowJob(workflow, "browser").includes(checksPullRequestGuard));
  assert.ok(
    workflowJob(workflow, "seed-catalogue").includes(strictPullRequestGuard),
  );
  assert.ok(workflowJob(workflow, "scope").includes(strictPullRequestGuard));
  assert.equal(
    workflowJob(workflow, "seed-catalogue").includes("dependabot[bot]"),
    false,
  );
});

test("the hosted seed job runs beside the checks on delivery changes", async () => {
  const job = workflowJob(await readCiWorkflow(), "seed-catalogue");
  assert.match(job, /^ {4}runs-on: ubuntu-latest$/m);
  assert.match(job, /^ {4}timeout-minutes: \d+$/m);
  assert.match(job, /uses:\s*actions\/checkout@[0-9a-f]{40}\b/);
  assert.match(job, /uses:\s*actions\/setup-node@[0-9a-f]{40}\b/);
  assert.match(job, /node-version-file:\s*\.nvmrc/);
  assert.match(job, /run:\s*npm ci\s*$/m);
});

test("the hosted seed job seeds preview and production from their own secrets", async () => {
  const workflow = await readCiWorkflow();
  const job = workflowJob(workflow, "seed-catalogue");
  const steps = workflowSteps(job);
  const preview = steps.find((step) =>
    step.includes("name: Seed preview catalogue"),
  );
  const production = steps.find((step) =>
    step.includes("name: Seed production catalogue"),
  );
  assert.ok(preview, "the workflow must seed the preview branch");
  assert.ok(production, "the workflow must seed the production branch");
  // TASK-27 AC #1 and #4: pull requests seed Neon's preview branch with
  // PREVIEW_DATABASE_URL; pushes to main seed the main branch with
  // PROD_DATABASE_URL. Each step names only its own secret. Fork pull
  // requests receive no repository secrets, so only same-repository pull
  // requests run the preview seed.
  assert.match(
    preview,
    /if:\s*github\.event_name == 'pull_request' && github\.event\.pull_request\.head\.repo\.full_name == github\.repository/,
  );
  assert.match(
    preview,
    /DATABASE_URL:\s*\$\{\{\s*secrets\.PREVIEW_DATABASE_URL\s*\}\}/,
  );
  assert.doesNotMatch(preview, /PROD_DATABASE_URL/);
  assert.match(production, /if:\s*github\.event_name == 'push'/);
  assert.match(
    production,
    /DATABASE_URL:\s*\$\{\{\s*secrets\.PROD_DATABASE_URL\s*\}\}/,
  );
  assert.doesNotMatch(production, /PREVIEW_DATABASE_URL/);
  // The job-level trust guard uses ||. Scope the no-fallback rule to the
  // seed steps so a missing preview secret still cannot reach production,
  // or the reverse: each missing secret stays an empty connection string.
  for (const step of [preview, production]) {
    assert.doesNotMatch(step, /\|\|/);
    assert.doesNotMatch(step, /secrets\.[A-Z_]+\s*&&/);
  }
  const secrets = [...job.matchAll(/secrets\.([A-Z0-9_]+)/g)].map(
    (match) => match[1],
  );
  assert.deepEqual([...new Set(secrets)].sort(), [
    "PREVIEW_DATABASE_URL",
    "PROD_DATABASE_URL",
  ]);
});

test("the hosted seed job runs the unchanged seed without DIRECT_URL or env files", async () => {
  const workflow = await readCiWorkflow();
  const job = workflowJob(workflow, "seed-catalogue");
  const steps = workflowSteps(job);
  const runCommands = steps
    .flatMap((step) => [...step.matchAll(/^\s+run:\s*(.+)$/gm)])
    .map((match) => match[1].trim());
  // TASK-27 AC #3 and #6: the job invokes the existing npm script as-is,
  // twice — once per branch — and runs nothing else beyond installing
  // dependencies.
  assert.deepEqual(runCommands, [
    "npm ci",
    "npm run db:seed",
    "npm run db:seed",
  ]);
  assert.match(job, /^ {6}DEV_CONTAINER: "1"$/m);
  // TASK-27 AC #4: only the pooled DATABASE_URL reaches CI; the migrations'
  // DIRECT_URL and the git-ignored hosted files stay out of the workflow.
  assert.doesNotMatch(job, /DIRECT_URL/);
  assert.doesNotMatch(job, /\.env/);
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  assert.equal(
    pkg.scripts["db:seed"],
    "sh scripts/dev-tasks.sh db:seed",
    "the workflow must call the existing local seed script unchanged",
  );
});

test("the Vercel build never runs the catalogue seed", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  // TASK-27 AC #5: seeding is a GitHub Actions job beside the deployment,
  // never part of the Vercel build. The app's build stays `next build` and
  // no pre/post build hook seeds the database; any Vercel config must not
  // add a seed command either.
  assert.equal(pkg.scripts.build, "next build");
  for (const hook of ["prebuild", "postbuild", "build"]) {
    assert.doesNotMatch(
      pkg.scripts[hook] ?? "",
      /seed/i,
      `npm script ${hook} must not run the seed`,
    );
  }
  const vercelConfig = await readFile(join(ROOT, "vercel.json"), "utf8").catch(
    () => "",
  );
  assert.doesNotMatch(vercelConfig, /seed/i);
});

test("every workflow job carries the trusted pull request guard", async () => {
  const files = (await readdir(join(ROOT, ".github/workflows"))).filter(
    (name) => name.endsWith(".yml"),
  );
  assert.ok(files.includes("ci.yml"));
  assert.ok(files.includes("privacy-cleanup.yml"));
  for (const name of files) {
    const workflow = await readFile(
      join(ROOT, ".github/workflows", name),
      "utf8",
    );
    assert.doesNotMatch(workflow, /pull_request_target/);
    assert.match(workflow, /^permissions:\n {2}contents: read$/m);
    const names = workflowNames(workflow);
    assert.ok(names.length > 0, name);
    for (const id of names) {
      const job = workflowJob(workflow, id);
      const guard =
        id === "checks" || id === "browser"
          ? checksPullRequestGuard
          : strictPullRequestGuard;
      assert.ok(job.includes(guard), `${name} ${id} is missing its guard`);
    }
  }
});

test("job conditions admit trusted pull requests and Dependabot checks only", async () => {
  const ci = await readCiWorkflow();
  const privacy = await readFile(
    join(ROOT, ".github/workflows/privacy-cleanup.yml"),
    "utf8",
  );
  const conditions = {
    scope: jobCondition(workflowJob(ci, "scope")),
    checks: jobCondition(workflowJob(ci, "checks")),
    browser: jobCondition(workflowJob(ci, "browser")),
    "seed-catalogue": jobCondition(workflowJob(ci, "seed-catalogue")),
    cleanup: jobCondition(workflowJob(privacy, "cleanup")),
  };
  const event = ({
    eventName,
    headRepo = "feerglas/cooking-challenge",
    association = "OWNER",
    login = "feerglas",
    ref = "refs/heads/main",
    kind = "full",
  }) => ({
    github: {
      event_name: eventName,
      repository: "feerglas/cooking-challenge",
      ref,
      event: {
        pull_request: {
          head: { repo: { full_name: headRepo } },
          author_association: association,
          user: { login },
        },
      },
    },
    needs: { scope: { result: "success", outputs: { kind } } },
    vars: { PRIVACY_CLEANUP_TARGET: "preview" },
    cancelled: () => false,
  });
  const expectRuns = (name, scope, runs) => {
    for (const [id, condition] of Object.entries(conditions)) {
      assert.equal(
        evaluateExpression(condition, scope),
        runs[id],
        `${name} ${id}`,
      );
    }
  };
  expectRuns(
    "fork",
    event({
      eventName: "pull_request",
      headRepo: "stranger/cooking-challenge",
      association: "NONE",
      login: "stranger",
      ref: "refs/pull/4/merge",
    }),
    {
      scope: false,
      checks: false,
      browser: false,
      "seed-catalogue": false,
      cleanup: false,
    },
  );
  expectRuns(
    "untrusted same repository",
    event({
      eventName: "pull_request",
      association: "CONTRIBUTOR",
      login: "contributor",
      ref: "refs/pull/5/merge",
    }),
    {
      scope: false,
      checks: false,
      browser: false,
      "seed-catalogue": false,
      cleanup: false,
    },
  );
  for (const association of ["OWNER", "MEMBER", "COLLABORATOR"]) {
    expectRuns(
      association,
      event({
        eventName: "pull_request",
        association,
        ref: "refs/pull/6/merge",
      }),
      {
        scope: true,
        checks: true,
        browser: true,
        "seed-catalogue": true,
        cleanup: false,
      },
    );
  }
  expectRuns("push to main", event({ eventName: "push" }), {
    scope: true,
    checks: true,
    browser: true,
    "seed-catalogue": true,
    cleanup: true,
  });
  expectRuns(
    "dependabot",
    event({
      eventName: "pull_request",
      association: "NONE",
      login: "dependabot[bot]",
      ref: "refs/pull/7/merge",
    }),
    {
      scope: false,
      checks: true,
      browser: true,
      "seed-catalogue": false,
      cleanup: false,
    },
  );
  expectRuns(
    "records-only trusted pull request",
    event({
      eventName: "pull_request",
      kind: "records",
      ref: "refs/pull/8/merge",
    }),
    {
      scope: true,
      checks: false,
      browser: false,
      "seed-catalogue": false,
      cleanup: false,
    },
  );
});
