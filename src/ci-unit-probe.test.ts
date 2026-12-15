import { expect, it } from "vitest";

it("fails deliberately for the CI unit-test failure proof", () => {
  expect(1).toBe(2);
});
