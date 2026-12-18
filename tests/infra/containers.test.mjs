import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { load } from "js-yaml";
import { expect, test } from "vitest";
import manifest from "../../package.json";

const read = (path) => readFileSync(path, "utf8");
const dev = load(read("compose.yaml"));
const checks = load(read("tests/infra/compose.yaml"));

test("the installed toolchain agrees with the declared versions", () => {
  const node = read(".nvmrc").trim();
  expect(process.versions.node).toBe(node);
  expect(manifest.engines.node).toBe(`${node.split(".")[0]}.x`);
  expect(read("Dockerfile")).toContain(
    `FROM node:${node}-bookworm-slim@sha256:`,
  );
  expect(existsSync(".tool-versions")).toBe(false);
  expect(parseEnv(read(".npmrc").replaceAll("-", "_"))).toMatchObject({
    engine_strict: "true",
    min_release_age: "3",
  });
  for (const name of ["tsx", "playwright", "@playwright/test"]) {
    const installed = JSON.parse(read(`node_modules/${name}/package.json`));
    expect(manifest.devDependencies[name]).toBe(installed.version);
  }
  expect(manifest.scripts.build).toBe("next build");
  expect(manifest.scripts.prebuild).toBeUndefined();
  expect(manifest.scripts.pretest).toBeUndefined();
});

test.each([
  ["sans-serif", "Sans"],
  ["system-ui", "Sans"],
  ["ui-sans-serif", "Sans"],
  ["serif", "Serif"],
  ["monospace", "Mono"],
])("offline %s is the expected font", (family, face) => {
  expect(
    execFileSync("fc-match", ["-f", "%{family}", family], { encoding: "utf8" }),
  ).toBe(`Liberation ${face}`);
});

test("production, development and browser tests cannot share a database by default", () => {
  const { db, dev: app, storybook } = dev.services;
  expect(db.image).toBe("postgres:17-alpine");
  expect(db.volumes).toEqual(["database:/var/lib/postgresql/data"]);
  expect(db.ports).toEqual(["127.0.0.1:5432:5432"]);
  expect(db.healthcheck.test.join(" ")).toContain("pg_isready -h 127.0.0.1");
  expect(app.depends_on.db.condition).toBe("service_healthy");
  expect(app.env_file).toContainEqual({ path: ".env.local", required: false });
  expect(storybook.depends_on).toBeUndefined();
  expect(storybook.env_file).toBeUndefined();
  const local = parseEnv(read(".env.example"));
  expect(app.environment).toEqual({
    DATABASE_URL: local.DATABASE_URL,
    DIRECT_URL: local.DIRECT_URL,
  });
  expect(local).toEqual({
    DATABASE_URL: "postgres://postgres:postgres@db:5432/cooking_challenge",
    DIRECT_URL: "postgres://postgres:postgres@db:5432/cooking_challenge",
    SITE_URL: "http://localhost:3000",
    RATE_LIMIT_SALT: expect.any(String),
  });
  const { runner, ...databases } = checks.services;
  expect(Object.keys(databases).sort()).toEqual(["e2e-db", "test-db"]);
  for (const service of Object.values(databases)) {
    expect(service.image).toBe(db.image);
    expect(service.healthcheck.test).toContain("pg_isready");
    expect(service.ports).toBeUndefined();
    expect(service.volumes).toBeUndefined();
  }
  expect(runner.build).toBe("../..");
  expect(runner.volumes).toBeUndefined();
  expect(runner.env_file).toBeUndefined();
  expect(runner.environment).not.toHaveProperty("DATABASE_URL");
});

test("the image excludes local secrets and only the CLI mounts login state", () => {
  for (const file of [
    ".env",
    ".env.prod",
    ".env.preview",
    ".env.local",
    ".git",
    ".vercel",
  ]) {
    expect(existsSync(file), file).toBe(false);
  }
  expect(read(".gitignore")).toMatch(/^\.env\*\n!\.env\.example$/m);
  const logins = Object.entries(dev.services).filter(([, service]) =>
    service.volumes.some((mount) => mount.includes("com.vercel.cli")),
  );
  expect(logins.map(([name]) => name)).toEqual(["vercel"]);
  expect(dev.services.vercel.build.target).toBe("hosting");
  expect(existsSync("node_modules/vercel")).toBe(false);
  const { optionalDependencies: cli } = JSON.parse(
    read("docker/vercel/package.json"),
  );
  expect(cli["@vercel/vc-native-linux-arm64"]).toMatch(/^\d+\.\d+\.\d+$/);
  expect(cli["@vercel/vc-native-linux-x64"]).toBe(
    cli["@vercel/vc-native-linux-arm64"],
  );
});

test("the root command rejects unsupported suites before trying Docker", () => {
  const invalid = spawnSync("./check", ["invalid"], { encoding: "utf8" });
  expect(invalid.status).toBe(2);
  expect(invalid.stderr).toContain("Usage:");
});
