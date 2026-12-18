import { randomBytes } from "node:crypto";

export { SHARE_TOKEN_LENGTH } from "./token-format";
export const SHARE_TOKEN_BYTES = 16;

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Unpadded RFC 4648 base32, most significant bit first. */
export function encodeBase32(bytes: Uint8Array): string {
  let encoded = "";
  for (let offset = 0; offset < bytes.length * 8; offset += 5) {
    // Each five-bit digit spans at most two bytes. Complete the final digit
    // with zero bits if it extends past the end of the input.
    const index = Math.floor(offset / 8);
    const pair = (bytes[index] << 8) | (bytes[index + 1] ?? 0);
    const shift = 16 - 5 - (offset % 8);
    encoded += alphabet[(pair >>> shift) & 31];
  }
  return encoded;
}

export function generateShareToken(): string {
  const entropy = randomBytes(SHARE_TOKEN_BYTES);
  return encodeBase32(entropy);
}
