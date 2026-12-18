import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fingerprint } from "./report-fingerprint.mjs";

test("the offline locator refuses links, partial and multiple tokens, and noninteractive input", () => {
  const token = "A".repeat(26);
  assert.match(fingerprint(token), /^[0-9a-f]{64}$/);
  assert.notEqual(fingerprint(token), fingerprint(token.toLowerCase()));
  for (const invalid of [
    `https://example.invalid/${token}`,
    token.slice(1),
    `${token},${token}`,
    `${token} `,
  ]) {
    assert.throws(() => fingerprint(invalid), /Invalid token/);
  }
  const run = spawnSync(process.execPath, ["scripts/report-fingerprint.mjs"], {
    input: token,
    encoding: "utf8",
  });
  assert.equal(run.status, 2);
  assert.equal(run.stdout, "");
  assert.ok(!run.stderr.includes(token));
});

test("hosted cleanup is opt-in, main-only and uses one worker secret for one purge", () => {
  const workflow = readFileSync(
    ".github/workflows/privacy-cleanup.yml",
    "utf8",
  );
  assert.match(workflow, /cron: "23 \* \* \* \*"/);
  assert.match(workflow, /github.ref == 'refs\/heads\/main' &&/);
  assert.match(
    workflow,
    /vars.PRIVACY_CLEANUP_TARGET == 'preview' \|\| vars.PRIVACY_CLEANUP_TARGET == 'production'/,
  );
  assert.match(
    workflow,
    /environment: privacy-\$\{\{ vars.PRIVACY_CLEANUP_TARGET \}\}/,
  );
  assert.deepEqual(workflow.match(/secrets\.\w+/g), [
    "secrets.PRIVACY_DATABASE_URL",
  ]);
  assert.match(workflow, /test -n "\$PRIVACY_EXPECTED_HOST"/);
  assert.deepEqual(workflow.match(/scripts\/privacy\.ts .+/g), [
    "scripts/privacy.ts purge > /dev/null",
  ]);
  const triggers = workflow.slice(0, workflow.indexOf("jobs:"));
  assert.doesNotMatch(triggers, /pull_request/);
  assert.doesNotMatch(workflow, /--schedule|retention_monitor|resend/i);
  assert.match(
    workflow,
    /github\.event_name != 'pull_request' \|\| \(github\.event\.pull_request\.head\.repo\.full_name == github\.repository && \(github\.event\.pull_request\.author_association == 'OWNER' \|\| github\.event\.pull_request\.author_association == 'MEMBER' \|\| github\.event\.pull_request\.author_association == 'COLLABORATOR'\)\)/,
  );
});
