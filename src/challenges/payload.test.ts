import { describe, expect, it } from "vitest";

import { parseChallengePayload } from "./payload";

describe("the create form payload parser (TASK-25)", () => {
  it("accepts the documented course shape", () => {
    const parsed = parseChallengePayload(
      JSON.stringify({
        courses: [
          {
            name: "Garden starter",
            illustration: "auto",
            ingredients: [
              { kind: "catalogue", slug: "tomato" },
              { kind: "custom", name: "smoked salt" },
            ],
          },
        ],
      }),
    );
    expect(parsed.ok).toBe(true);
  });

  it("refuses missing, malformed or wrongly shaped payloads", () => {
    expect(parseChallengePayload(null).ok).toBe(false);
    expect(parseChallengePayload("not json").ok).toBe(false);
    expect(parseChallengePayload(JSON.stringify(null)).ok).toBe(false);
    expect(parseChallengePayload(JSON.stringify({ courses: "none" })).ok).toBe(
      false,
    );
    expect(
      parseChallengePayload(
        JSON.stringify({ courses: [{ name: "x", illustration: "auto" }] }),
      ).ok,
    ).toBe(false);
    expect(
      parseChallengePayload(
        JSON.stringify({
          courses: [
            {
              name: "x",
              illustration: "auto",
              ingredients: [{ kind: "catalogue", slug: "" }],
            },
          ],
        }),
      ).ok,
    ).toBe(false);
  });
});
