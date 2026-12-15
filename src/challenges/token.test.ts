import { describe, expect, it } from "vitest";

import { encodeBase32, generateShareToken, SHARE_TOKEN_LENGTH } from "./token";

describe("the share token generator (TASK-25 AC #5)", () => {
  it("encodes bytes with RFC 4648 base32 without padding", () => {
    expect(encodeBase32(new TextEncoder().encode("foo"))).toBe("MZXW6");
    expect(encodeBase32(new TextEncoder().encode("foobar"))).toBe("MZXW6YTBOI");
    expect(encodeBase32(new Uint8Array(16))).toBe("A".repeat(26));
  });

  it("produces 26 base32 characters from 128 CSPRNG bits", () => {
    for (let index = 0; index < 50; index += 1) {
      const token = generateShareToken();
      expect(token).toHaveLength(SHARE_TOKEN_LENGTH);
      expect(token).toMatch(/^[A-Z2-7]{26}$/);
    }
  });

  it("produces a fresh value each time", () => {
    const tokens = new Set(
      Array.from({ length: 100 }, () => generateShareToken()),
    );
    expect(tokens.size).toBe(100);
  });
});
