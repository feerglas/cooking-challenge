import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

// Use temporary Git trees and the actual pre-push stdin protocol. No remote,
// commits, network access, package installation or database is needed.
function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "delivery-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (command, args, env = {}, input) => {
    const result = spawnSync(command, args, {
      cwd,
      env: { PATH: `${cwd}:${process.env.PATH}`, HOME: cwd, ...env },
      input,
      encoding: "utf8",
    });
    assert.ifError(result.error);
    return result;
  };
  const git = (...args) => {
    const result = run("git", args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git("init", "-q");
  mkdirSync(join(cwd, "scripts"));
  for (const name of ["administrative-diff.sh", "ci-scope.sh"]) {
    copyFileSync(new URL(name, import.meta.url), join(cwd, "scripts", name));
  }
  writeFileSync(
    join(cwd, "gh"),
    '#!/bin/sh\nprintf "%s" "$PREVIOUS"\nexit "${GH_EXIT:-0}"\n',
    { mode: 0o755 },
  );
  function tree(path, content = "updated") {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), content);
    git("add", "--", path);
    return git("write-tree");
  }
  const ref = "refs/heads/task-7-example";
  const line = (from, to) => `${ref} ${to} ${ref} ${from}\n`;
  const hook = (input, reason = "") =>
    run(
      new URL("../.githooks/pre-push", import.meta.url).pathname,
      ["origin"],
      { DELIVERY_PUSH: reason },
      input,
    );
  const scope = (env) => {
    const result = run("sh", ["scripts/ci-scope.sh"], env);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  return { tree, line, hook, scope };
}

test("pre-push batches records, checks every ref and permits only explicit exceptions", (t) => {
  const { tree, line, hook } = fixture(t);
  const ticket = "backlog/tasks/task-7 - Example.md";
  const base = tree(ticket, "status: In Progress\n");
  const records = tree("backlog/docs/doc-7 - Review.md");
  const docs = tree("docs/workflow.md");
  const accepted = tree(ticket, "status: Done\n");
  const evidence = tree("backlog/docs/doc-7 - Review.md", "notes");
  const code = tree("src/feature.ts");
  const summary = tree(ticket, "status: Done\nsummary");
  assert.equal(hook(line(base, records)).status, 1);
  assert.equal(hook(line(base, docs)).status, 1);
  assert.equal(hook(line(base, records), "docs-deliverable").status, 1);
  assert.equal(hook(line(base, docs), "docs-deliverable").status, 0);
  assert.equal(hook(line(base, records), "final-sync").status, 1);
  assert.equal(hook(line(base, accepted), "final-sync").status, 0);
  assert.equal(hook(line(accepted, evidence), "final-sync").status, 1);
  assert.equal(hook(line(base, records), "po-request").status, 0);
  assert.equal(hook(line(base, summary)).status, 0);
  assert.equal(hook(line(base, code) + line(code, summary)).status, 1);
  assert.equal(hook(line("missing", summary)).status, 1);
  assert.equal(hook(line("0".repeat(40), records)).status, 1);
  assert.equal(
    hook(`(delete) ${"0".repeat(40)} refs/heads/old ${base}\n`).status,
    0,
  );
});

test("CI checks the full main range, including removals and unknown paths", (t) => {
  const { tree, scope } = fixture(t);
  const base = tree("README.md");
  const notes = tree("backlog/tasks/name\nwith spaces.md");
  const push = (from, to) =>
    scope({ GITHUB_EVENT_NAME: "push", BEFORE: from, GITHUB_SHA: to });
  assert.equal(push(base, notes), "records");
  assert.equal(push("missing", notes), "full");
  for (const path of [
    "backlog/config.yml",
    "docs/design/screen.html",
    "AGENTS.md",
    "src/example.md",
    "data/ingredients.json",
    ".github/workflows/ci.yml",
  ]) {
    const next = tree(path);
    assert.equal(push(notes, next), "full", path);
    assert.equal(push(next, notes), "full", path);
  }
});

test("a records update to a code PR requires previous success for the same PR, head and base", (t) => {
  const { tree, scope } = fixture(t);
  const base = tree("README.md");
  const docs = tree("docs/notes.md");
  const code = tree("src/feature.ts");
  const notes = tree("backlog/tasks/notes.md");
  const pr = {
    GITHUB_EVENT_NAME: "pull_request",
    GITHUB_REPOSITORY: "org/app",
    PR_REPO: "org/app",
    PR_NUMBER: "9",
    PR_ACTION: "synchronize",
    PR_BASE: base,
    BEFORE: code,
    PR_HEAD: notes,
    GITHUB_SHA: notes,
    PREVIOUS: `${code}\tCI PR 9 base ${base}\tsuccess`,
  };
  assert.equal(
    scope({ ...pr, PR_ACTION: "opened", GITHUB_SHA: docs }),
    "records",
  );
  assert.equal(scope(pr), "records");
  for (const change of [
    { PR_ACTION: "opened" },
    { PR_REPO: "other/app" },
    { PR_NUMBER: "10" },
    { PR_BASE: docs },
    { BEFORE: docs },
    { GH_EXIT: "1" },
    { PREVIOUS: "" },
    { PREVIOUS: pr.PREVIOUS.replace("success", "failure") },
    { PREVIOUS: pr.PREVIOUS.replace("success", "cancelled") },
    { PREVIOUS: pr.PREVIOUS.replace(code, notes) },
  ])
    assert.equal(scope({ ...pr, ...change }), "full", JSON.stringify(change));
});
