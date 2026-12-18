/**
 * The share-token shape, with no Node builtins, so the create page can
 * import it from a browser test. Generation stays in token.ts.
 */
export const SHARE_TOKEN_LENGTH = 26;

const SHARE_TOKEN = /^[A-Za-z2-7]+$/;

export const isShareToken = (value: string) =>
  value.length >= SHARE_TOKEN_LENGTH && SHARE_TOKEN.test(value);
