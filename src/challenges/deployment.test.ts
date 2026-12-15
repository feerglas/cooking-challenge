import { describe, expect, it } from "vitest";

import { isCreationEnabled } from "./deployment";

describe("the deployment guard before TASK-28 (TASK-25 AC #6)", () => {
  it("allows only an explicit local development or test runtime", () => {
    expect(isCreationEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(isCreationEnabled({ NODE_ENV: "test" })).toBe(true);
  });

  it("fails closed when the environment is empty or production-shaped", () => {
    expect(isCreationEnabled({})).toBe(false);
    expect(isCreationEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isCreationEnabled({ NODE_ENV: "staging" })).toBe(false);
  });

  it("keeps creation disabled on every Vercel deployment, Preview included", () => {
    expect(isCreationEnabled({ NODE_ENV: "development", VERCEL: "1" })).toBe(
      false,
    );
    expect(
      isCreationEnabled({
        NODE_ENV: "test",
        VERCEL: "1",
        VERCEL_ENV: "preview",
      }),
    ).toBe(false);
    expect(
      isCreationEnabled({ NODE_ENV: "development", VERCEL_ENV: "preview" }),
    ).toBe(false);
    expect(
      isCreationEnabled({ NODE_ENV: "development", VERCEL_ENV: "production" }),
    ).toBe(false);
  });
});
