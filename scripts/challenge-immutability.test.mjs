import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import test from "node:test";

test("public code cannot reach operator removal or mutate saved challenge rows", () => {
  // ESLint confines queries to src/db. Check the other side of that boundary:
  // application modules use the public index, never schema, fixtures or jobs.
  for (const file of globSync("src/**/*.{ts,tsx}")) {
    if (
      /^src\/(db|maintenance)\/|\.(test|stories|fixture|browser)\./.test(file)
    )
      continue;
    const code = readFileSync(file, "utf8");
    assert.doesNotMatch(
      code,
      /["'][^"']*\/(?:db\/(?!index["'])|maintenance\/)/,
      file,
    );
    assert.doesNotMatch(code, /remove_one_challenge|runMaintenance/, file);
  }
  const access = readFileSync("src/db/index.ts", "utf8");
  assert.doesNotMatch(access, /remove_one_challenge|runMaintenance/);
  assert.doesNotMatch(
    access,
    /\b(?:update|delete\s+from|truncate)\s+(?:public\.)?(?:challenges|courses|course_ingredients)\b/i,
  );
  for (const [, table] of access.matchAll(
    /\.(?:update|delete)\(\s*([^)]+)\)/g,
  )) {
    assert.equal(table, "schema.rateLimitWindows");
  }
  for (const [, table, statement] of access.matchAll(
    /\.insert\(schema\.(\w+)\)([^;]*);/g,
  )) {
    if (["challenges", "courses", "courseIngredients"].includes(table)) {
      assert.doesNotMatch(statement, /\.onConflictDoUpdate/);
    }
  }
});
