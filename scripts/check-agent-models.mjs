// In the sandbox: opencode debug agents | docker compose run --rm -T dev node scripts/check-agent-models.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import config from "../opencode.json" with { type: "json" };

const agents = JSON.parse(readFileSync(0, "utf8"));
const flash = "opencode-go/deepseek-v4.1-flash";
assert.equal(config.model, flash, "Unexpected project default");

// Only the built-in developer (build) may inherit the project default.
for (const [role, expected] of Object.entries({
  build: flash,
  ux: flash,
  "tech-lead": `${flash}#high`,
  architect: "opencode-go/glm-5.3",
  reviewer: "opencode-go/glm-5.3",
  security: "opencode-go/kimi-k3.1-pro#high",
  "ui-designer": "opencode/gpt-6.3-astra",
})) {
  const agent = agents.find(({ id }) => id === role);
  assert.ok(agent, `Missing role: ${role}`);
  const model = agent.model;
  const route = model
    ? `${model.providerID}/${model.id}${model.variant ? `#${model.variant}` : ""}`
    : role === "build"
      ? config.model
      : undefined;
  assert.equal(route, expected, `Unexpected model for ${role}`);
  console.log(`${role}: ${route}`);
}
