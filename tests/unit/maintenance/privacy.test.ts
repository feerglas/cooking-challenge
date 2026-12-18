import { spawnSync } from "node:child_process";
import { expect, test, vi } from "vitest";
import { runMaintenance } from "@/db/maintenance";
import { fingerprint } from "../../../scripts/report-fingerprint.mjs";

const token = "abcdefghijklmnopqrstuvwxyz";

test("the offline fingerprint is the lowercase SHA-256 of the unmodified token", () => {
  expect(fingerprint(token)).toBe(
    "71c480df93d6ae2f1efad1447c66c9525e316218cf51fc8d9ed832f2daf18b73",
  );
  expect(fingerprint(token.toUpperCase())).not.toBe(fingerprint(token));
  expect(fingerprint(`${token}234567`)).toMatch(/^[a-f0-9]{64}$/);
});

test.each([
  token.slice(1),
  `${token} `,
  `${token}\n`,
  `${token}0`,
  `${token},${token}`,
  `https://example.invalid/${token}`,
  `${token}?ref=share`,
])("the helper refuses malformed evidence: %j", (value) => {
  expect(() => fingerprint(value)).toThrow("Invalid token");
});

test.each([
  "postgres://web:example@db/test",
  "postgres://challenge_resolver:example@db/test",
  "postgres://challenge_remover@db/test",
  "postgres://challenge_remover:example@db/",
  "postgres://challenge_remover:example@db/test?sslmode=disable",
  "postgres://challenge_remover:example@db/test#fragment",
  "https://challenge_remover:example@db/test",
])("the remover rejects %s before asking for case data", async (url) => {
  const ask = vi.fn();
  await expect(runMaintenance("remove", url, ask)).rejects.toThrow(
    "Dedicated direct connection",
  );
  expect(ask).not.toHaveBeenCalled();
});

function invoke(args: string[], env: Record<string, string> = {}) {
  return spawnSync(process.execPath, args, {
    encoding: "utf8",
    env: { NODE_ENV: "test", PATH: process.env.PATH, ...env },
    input: `${token}\n`,
    timeout: 10_000,
  });
}

const cli = ["--import", "tsx", "scripts/privacy.ts"];

test.each([
  { args: ["scripts/report-fingerprint.mjs"] },
  { args: ["scripts/report-fingerprint.mjs", token] },
  { args: [...cli, "resolve"] },
  { args: [...cli, "remove"] },
  { args: [...cli, "purge", token] },
  { args: [...cli, "check", "--schedule"] },
  { args: [...cli, token] },
])(
  "piped or unexpected input is refused without disclosure: $args",
  ({ args }) => {
    const result = invoke(args);
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).not.toContain(token);
  },
);

test("a malformed private URI fails without disclosing the rejected value", () => {
  const result = invoke([...cli, "purge"], {
    PRIVACY_DATABASE_URL: `not a URI: ${token}`,
    PRIVACY_EXPECTED_HOST: "test-db",
  });
  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toMatch(/^ALERT: purge failed/);
  expect(result.stderr).not.toContain(token);
});
