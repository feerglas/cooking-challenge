import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const workflow = readFileSync(".github/workflows/privacy-cleanup.yml", "utf8");
const [triggers, jobs] = workflow.split(/^jobs:\s*$/m);

test("cleanup is hourly or manually dispatched, with no pull request trigger", () => {
  expect(triggers.match(/cron:.+/g)).toEqual(['cron: "23 * * * *"']);
  expect(triggers).toContain("workflow_dispatch:");
  expect(triggers).not.toContain("pull_request");
});

test("the main branch job rejects all PRs and requires an approved environment", () => {
  const condition = jobs.replace(/\s+/g, " ");
  expect(condition).toContain(
    "github.ref == 'refs/heads/main' && (github.event_name == 'schedule' || github.event_name == 'workflow_dispatch') && (vars.PRIVACY_CLEANUP_TARGET == 'preview' || vars.PRIVACY_CLEANUP_TARGET == 'production')",
  );
  expect(jobs).toContain(
    "environment: privacy-${{ vars.PRIVACY_CLEANUP_TARGET }}",
  );
});

test("the worker receives one secret, checks the expected host and runs one quiet purge", () => {
  expect(workflow.match(/secrets\.\w+/g)).toEqual([
    "secrets.PRIVACY_DATABASE_URL",
  ]);
  expect(jobs).toContain(
    "PRIVACY_DATABASE_URL: ${{ secrets.PRIVACY_DATABASE_URL }}",
  );
  expect(jobs).toContain(
    "PRIVACY_EXPECTED_HOST: ${{ vars.PRIVACY_EXPECTED_HOST }}",
  );
  expect(jobs).toMatch(
    /test -n "\$PRIVACY_EXPECTED_HOST"\s+node --import tsx scripts\/privacy\.ts purge > \/dev\/null/,
  );
  expect(workflow.match(/scripts\/privacy\.ts .+/g)).toEqual([
    "scripts/privacy.ts purge > /dev/null",
  ]);
  expect(workflow).not.toMatch(/--schedule|retention_monitor|resend/i);
});
