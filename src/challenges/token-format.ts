// Existing links may be longer than the tokens we issue today.
export const SHARE_TOKEN_LENGTH = 26;

export function isShareToken(value: string): boolean {
  return value.length >= SHARE_TOKEN_LENGTH && !/[^A-Za-z2-7]/.test(value);
}
