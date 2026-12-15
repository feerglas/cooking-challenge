import { describe, expect, it } from "vitest";

import { isCreationEnabled } from "./deployment";

describe("the deployment guard before TASK-28 (TASK-25 AC #6)", () => {
  it("allows local development and the test suite", () => {
    expect(isCreationEnabled({})).toBe(true);
  });

  it("keeps creation disabled on every Vercel deployment, Preview included", () => {
    expect(isCreationEnabled({ VERCEL: "1" })).toBe(false);
    expect(isCreationEnabled({ VERCEL: "1", VERCEL_ENV: "preview" })).toBe(
      false,
    );
    expect(isCreationEnabled({ VERCEL_ENV: "production" })).toBe(false);
  });
});
