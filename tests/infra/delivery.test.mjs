import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { expect, test } from "vitest";

const yaml = (file) => load(readFileSync(`.github/${file}`, "utf8"));
const workflow = yaml("workflows/ci.yml");
const { checks, seed } = workflow.jobs;
const sameRepo =
  "github.event.pull_request.head.repo.full_name == github.repository";
const trusted = `contains(fromJSON('["OWNER","MEMBER","COLLABORATOR"]'), github.event.pull_request.author_association)`;
const login = "github.event.pull_request.user.login";

test("main and trusted PRs run exactly the same entry point as local development", () => {
  expect(workflow.on).toEqual({
    push: { branches: ["main"] },
    pull_request: null,
  });
  expect(workflow.permissions).toEqual({ contents: "read" });
  expect(Object.keys(workflow.jobs)).toEqual(["checks", "seed"]);
  expect(checks.if).toBe(
    `github.event_name == 'push' || (${sameRepo} && (${trusted} || ${login} == 'dependabot[bot]'))`,
  );
  expect(checks.steps.flatMap((step) => step.run ?? [])).toEqual(["./check"]);
  expect(JSON.stringify(checks)).not.toContain("secrets.");
  for (const job of [checks, seed]) {
    for (const { uses } of job.steps.filter((step) => step.uses))
      expect(uses).toMatch(/@[a-f0-9]{40}$/);
    expect(job.steps[0].with["persist-credentials"]).toBe(false);
  }
});

test("only a successful, trusted non-bot update can seed the corresponding environment", () => {
  expect(seed.needs).toBe("checks");
  expect(seed.if).toBe(
    `github.event_name == 'push' || (${sameRepo} && ${login} != 'dependabot[bot]' && ${trusted})`,
  );
  expect(seed.steps.filter((step) => step.env)).toEqual(
    [
      ["pull_request", "PREVIEW"],
      ["push", "PROD"],
    ].map(([event, target]) => ({
      if: `github.event_name == '${event}'`,
      run: "npm run db:seed",
      env: { DATABASE_URL: `\${{ secrets.${target}_DATABASE_URL }}` },
    })),
  );
  expect(JSON.stringify(seed)).not.toMatch(/DIRECT_URL|\.env\.|migrate/);
});

test("one monthly update group covers all dependency files", () => {
  const bot = yaml("dependabot.yml");
  expect(bot["multi-ecosystem-groups"]).toEqual({
    dependencies: { schedule: { interval: "monthly" } },
  });
  const paths = {};
  for (const update of bot.updates) {
    expect(update["multi-ecosystem-group"]).toBe("dependencies");
    expect(update.patterns).toEqual(["*"]);
    paths[update["package-ecosystem"]] = update.directories ?? [
      update.directory,
    ];
  }
  expect(paths).toEqual({
    npm: ["/", "/docker/vercel"],
    "github-actions": ["/"],
    docker: ["/"],
    "docker-compose": ["/", "/tests/infra"],
  });
});
