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
for (const id of ["ux", "architect", "reviewer", "security"]) {
  assert.ok(
    agents.some((agent) => agent.id === id),
    `Missing ${id}`,
  );
}

// Evaluate examples against the resolved rules, not just the role file.
// https://opencode.ai/docs/permissions/ — last match wins; * includes slashes.
function matches(pattern, value) {
  const expression = RegExp.escape(pattern)
    .replaceAll("\\*", ".*")
    .replaceAll("\\?", ".");
  return new RegExp(`^${expression}$`, "s").test(value);
}
function check(action, resource, expected) {
  const rule = designer.permissions.findLast(
    (entry) =>
      matches(entry.action, action) && matches(entry.resource, resource),
  );
  assert.equal(rule?.effect, expected, `${action} ${resource}`);
}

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
  "UI Designer model, mode and permission examples passed (offline).",
);
