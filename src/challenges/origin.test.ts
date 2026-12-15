import { describe, expect, it } from "vitest";

import { isAllowedOrigin, requestOrigin } from "./origin";

const headersOf = (values: Record<string, string>) => new Headers(values);

describe("the creation origin check (TASK-28 AC #1)", () => {
  it("accepts a same-origin request addressed to a local or proxied host", () => {
    expect(
      isAllowedOrigin(
        headersOf({
          origin: "http://localhost:3000",
          host: "localhost:3000",
        }),
      ),
    ).toBe(true);

    expect(
      isAllowedOrigin(
        headersOf({
          origin: "https://cooking-challenge-preview.vercel.app",
          host: "cooking-challenge-preview.vercel.app",
          "x-forwarded-host": "cooking-challenge-preview.vercel.app",
          "x-forwarded-proto": "https",
        }),
      ),
    ).toBe(true);
  });

  it("refuses a missing, null, malformed or foreign Origin", () => {
    const target = {
      host: "cooking-challenge.vercel.app",
      "x-forwarded-proto": "https",
    };
    expect(isAllowedOrigin(headersOf(target))).toBe(false);
    expect(isAllowedOrigin(headersOf({ ...target, origin: "null" }))).toBe(
      false,
    );
    expect(
      isAllowedOrigin(
        headersOf({
          ...target,
          origin: "https://cooking-challenge.vercel.app/",
        }),
      ),
    ).toBe(false);
    expect(
      isAllowedOrigin(
        headersOf({
          ...target,
          origin: "https://cooking-challenge.vercel.app/path",
        }),
      ),
    ).toBe(false);
    expect(
      isAllowedOrigin(headersOf({ ...target, origin: "https://evil.example" })),
    ).toBe(false);
    expect(
      isAllowedOrigin(
        headersOf({
          ...target,
          origin: "https://cooking-challenge.vercel.app.evil.example",
        }),
      ),
    ).toBe(false);
  });

  it("requires the protocol and port to match the request target", () => {
    expect(
      isAllowedOrigin(
        headersOf({
          origin: "https://localhost:3000",
          host: "localhost:3000",
        }),
      ),
    ).toBe(false);
    expect(
      isAllowedOrigin(
        headersOf({
          origin: "http://localhost:3001",
          host: "localhost:3000",
        }),
      ),
    ).toBe(false);
    expect(
      isAllowedOrigin(
        headersOf({
          origin: "https://example.com",
          host: "example.com",
          "x-forwarded-proto": "http",
        }),
      ),
    ).toBe(false);
  });

  it("refuses when the request has no host to compare against", () => {
    expect(isAllowedOrigin(headersOf({ origin: "https://example.com" }))).toBe(
      false,
    );
    expect(requestOrigin(headersOf({}))).toBeNull();
  });
});
