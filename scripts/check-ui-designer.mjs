// Run in the sandbox: opencode debug agents | docker compose exec -T dev node scripts/check-ui-designer.mjs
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
console.log(
  "Web permissions for all six roles and UI Designer checks passed (offline).",
);
