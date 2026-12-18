import { expect, it } from "vitest";
import {
  encodeBase32,
  generateShareToken,
  SHARE_TOKEN_BYTES,
  SHARE_TOKEN_LENGTH,
} from "@/challenges/token";
import { isShareToken } from "@/challenges/token-format";

it.each([
  ["", ""],
  ["f", "MY"],
  ["fo", "MZXQ"],
  ["foo", "MZXW6"],
  ["foob", "MZXW6YQ"],
  ["fooba", "MZXW6YTB"],
  ["foobar", "MZXW6YTBOI"],
])(
  "encodes RFC 4648 vector '%s' without trailing padding",
  (text, expected) => {
    expect(encodeBase32(Buffer.from(text))).toBe(expected);
  },
);

it("zero-fills only the final two bits of a 128-bit token", () => {
  expect(SHARE_TOKEN_BYTES).toBe(16);
  expect(SHARE_TOKEN_LENGTH).toBe(26);
  const bytes = new Uint8Array(SHARE_TOKEN_BYTES);
  expect(encodeBase32(bytes)).toBe("A".repeat(26));
  expect(encodeBase32(bytes.fill(255))).toBe("7".repeat(25) + "4");
});

it("issues distinct, canonical links", () => {
  const issued = Array.from({ length: 100 }, () => generateShareToken());
  expect(new Set(issued).size).toBe(issued.length);
  for (const value of issued) {
    expect(value).toMatch(/^[A-Z2-7]{25}[AEIMQUY4]$/);
    expect(isShareToken(value)).toBe(true);
  }
});

it("accepts longer mixed-case tokens but rejects short links and non-base32 characters", () => {
  const value = "aB".repeat(13);
  expect(isShareToken(value + "27")).toBe(true);
  expect(isShareToken(value.slice(1))).toBe(false);
  for (const invalid of ["0", "1", "8", "9", "/", "=", "\n"]) {
    expect(isShareToken(value + invalid)).toBe(false);
  }
});
