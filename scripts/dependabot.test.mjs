import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// TASK-49: the committed config is the contract. No network, so this
// cannot see GitHub's Insights page; it proves the file that page reads.
test("dependabot opens one monthly group for every ecosystem", async () => {
  const file = await readFile(".github/dependabot.yml", "utf8");
  assert.match(file, /^version: 2$/m);
  assert.equal(file.match(/interval: "monthly"/g)?.length, 1);
  assert.match(
    file,
    /multi-ecosystem-groups:\n {2}dependencies:\n {4}schedule:\n {6}interval: "monthly"/,
  );

  const ecosystems = ["npm", "github-actions", "docker", "docker-compose"];
  for (const ecosystem of ecosystems) {
    assert.match(file, new RegExp(`package-ecosystem: "${ecosystem}"`));
  }
  assert.equal(file.match(/multi-ecosystem-group: "dependencies"/g)?.length, 4);
  assert.equal(file.match(/patterns: \["\*"\]/g)?.length, 4);
  assert.match(file, /package-ecosystem: "npm"\n {4}directory: "\/"/);
  assert.match(
    file,
    /package-ecosystem: "github-actions"\n {4}directory: "\/"/,
  );
  assert.match(
    file,
    /package-ecosystem: "docker"\n {4}directories:\n {6}- "\/docker\/dev"\n {6}- "\/docker\/backlog"/,
  );
  assert.match(
    file,
    /package-ecosystem: "docker-compose"\n {4}directory: "\/"/,
  );
  assert.equal(file.match(/^\s+schedule:/gm)?.length, 1);
  assert.doesNotMatch(file, /^\s+groups:/m);
});
