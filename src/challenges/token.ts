import { randomBytes } from "node:crypto";

export { SHARE_TOKEN_LENGTH } from "./token-format";

/**
 * The share-token alphabet (RFC 4648 base32): A-Z and 2-7. The schema
 * accepts either case, and the share view may render the token
 * lowercase in URLs (TASK-19); the creator flow generates it in the
 * canonical uppercase form.
 */
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/**
 * 128 bits of CSPRNG output encode to 26 unpadded base32 characters:
 * 25 full 5-bit groups plus one final 3-bit group padded to 5 bits.
 */
export const SHARE_TOKEN_BYTES = 16;

/**
 * Encodes bytes as unpadded RFC 4648 base32 (uppercase alphabet). Kept
 * pure and exported so the token tests can pin the encoding itself.
 */
export function encodeBase32(bytes: Uint8Array): string {
  let output = "";
  let buffer = 0;
  let bits = 0;

  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      output += BASE32_ALPHABET[(buffer >> bits) & 31];
    }
    // Keep only the unconsumed low bits so the bitwise operations stay
    // inside JavaScript's 32-bit integer range.
    buffer &= bits === 0 ? 0 : (1 << bits) - 1;
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(buffer << (5 - bits)) & 31];
  }

  return output;
}

/**
 * A fresh 128-bit CSPRNG share token, 26 base32 characters (TASK-25
 * AC #5). The database's unique index is the final guard against a
 * collision; this generator never uses Math.random.
 */
export function generateShareToken(): string {
  return encodeBase32(randomBytes(SHARE_TOKEN_BYTES));
}
