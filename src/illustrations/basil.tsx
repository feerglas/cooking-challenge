import { illustration, smile, sparkles } from "./shared/drawing";

export const BasilIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M57 65Q39 78 36 54l-5-3m5 3 5-6m62 16q14 6 20-8"
    />
    <path
      className="cc-mint"
      d="M79 45C39 50 44 16 44 16q36 0 35 29ZM79 46Q81 12 116 18q-3 34-37 28Z"
    />
    <path className="cc-green" d="M79 46Q56 26 80 5q21 24-1 41Z" />
    <path d="M79 46l-21-17m22 17 21-16m-22 15 1-24" />
    <path className="cc-gold" d="M52 44l56-1-6 36q-3 12-41 7Z" />
    <path className="cc-red" d="M49 43q31-3 62 0l-1 9-60 1Z" />
    <g transform="translate(8 13) scale(.9)">{smile}</g>
    <path className="cc-flourish" d="M68 87v7h-7m30-7 3 6 7-2" />
  </>,
);
