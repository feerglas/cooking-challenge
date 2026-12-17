// Run in the sandbox: opencode debug agents | docker compose run --rm -T dev node scripts/check-ui-designer.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const agents = JSON.parse(readFileSync(0, "utf8"));
const designer = agents.find(({ id }) => id === "ui-designer");
assert.equal(designer?.mode, "subagent");
assert.deepEqual(designer.model, {
  providerID: "opencode",
  id: "gpt-6.3-astra",
});

// Evaluate examples against the resolved rules, not just the role file.
// https://opencode.ai/docs/permissions/ — last match wins; * includes slashes.
function matches(pattern, value) {
  const expression = RegExp.escape(pattern)
    .replaceAll("\\*", ".*")
    .replaceAll("\\?", ".");
  return new RegExp(`^${expression}$`, "s").test(value);
}
function check(action, resource, expected, agent = designer) {
  const rule = agent.permissions.findLast(
    (entry) =>
      matches(entry.action, action) && matches(entry.resource, resource),
  );
  assert.equal(rule?.effect, expected, `${agent.id}: ${action} ${resource}`);
}

for (const id of [
  "build",
  "ux",
  "architect",
  "reviewer",
  "security",
  "ui-designer",
  "tech-lead",
]) {
  const agent = agents.find((entry) => entry.id === id);
  assert.ok(agent, `Missing ${id}`);
  check("websearch", "accessible buttons", "allow", agent);
  check("webfetch", "https://www.w3.org/WAI/", "allow", agent);
}
check("webfetch", "http://www.w3.org/WAI/", "deny");
check("read", "AGENTS.md", "allow");
check("read", "backlog/drafts/draft-1 - Example.md", "allow");
check("read", "backlog/docs/doc-4 - Viewports.md", "allow");
check("read", "src/app/globals.css", "allow");
check("read", ".design-previews/render-123456/360.png", "allow");
check("read", ".env", "deny");
check("edit", "docs/design/screens/example.html", "allow");
for (const path of [
  "docs/design/script.js",
  "docs/design/settings.json",
  "docs/design-old/example.html",
  "docs/setup.md",
  "src/app/page.tsx",
  "public/example.html",
  "backlog/docs/doc-4 - Viewports.md",
  "opencode.json",
  ".opencode/agents/ux.md",
]) {
  check("edit", path, "deny");
}
check("shell", "backlog task list", "deny");
check("subagent", "build", "deny");
check("external_directory", "/tmp/*", "deny");
check("execute", "*", "deny");

const lead = agents.find(({ id }) => id === "tech-lead");
assert.equal(lead.mode, "subagent");
check(
  "subagent",
  "tech-lead",
  "allow",
  agents.find(({ id }) => id === "build"),
);
for (const path of [
  "AGENTS.md",
  "backlog/tasks/task-1 - Example.md",
  "backlog/tasks/task-22 - Run-migrations-through-.env.preview.md",
  "backlog/drafts/draft-1 - Example.md",
  "backlog/decisions/decision-1 - Example.md",
  "backlog/docs/doc-3 - Product.md",
  ".github/workflows/ci.yml",
  ".nvmrc",
  ".npmrc",
  ".vercel/repo.json",
  "src/db/schema.ts",
  ".env.example",
]) {
  check("read", path, "allow", lead);
  check("edit", path, "deny", lead);
}
check("glob", "backlog/tasks/*.md", "allow", lead);
for (const [action, resource] of [
  ["read", ".env"],
  ["read", ".env.prod"],
  ["read", ".vercel/project.json"],
  ["read", ".npmrc.local"],
  ["read", "private/.nvmrc"],
  ["read", "backlog/tasks/.env.preview"],
  ["read", "scripts/.env.preview"],
  ["webfetch", "http://example.org"],
  ["external_directory", "/tmp/*"],
  ["subagent", "build"],
  ["execute", "*"],
  ["shell", "npm run db:seed"],
  ["shell", "backlog task edit TASK-1 --comment test"],
  ["shell", "backlog task edit TASK-1 --comment test -s Done"],
  [
    "shell",
    "backlog task edit TASK-1 --comment-author @tech-lead --comment test -s Done",
  ],
  ["shell", "backlog draft edit DRAFT-1 --comment test --ac change"],
]) {
  check(action, resource, "deny", lead);
}
console.log(
  "Web permissions for all seven roles, UI Designer and Technical Lead checks passed (offline).",
);
