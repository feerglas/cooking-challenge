import { illustration, smile, sparkles } from "./shared/drawing";

export const LemonIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M63 73Q62 91 47 84l1-6m42-4 12 14 8-4M50 61Q34 61 35 48m73 3q14 1 14-15l6-2m-6 2-4-6"
    />
    <g transform="rotate(-11 80 55)">
      <path
        className="cc-gold"
        d="M46 48Q72 7 113 42c12-1 14 11 5 16-12 32-57 32-74 6-13-1-12-15 2-16Z"
      />
      <path className="cc-green" d="M93 31Q90 9 65 11q6 22 28 20Z" />
      <path d="M94 31q4-9 12-10M54 50l2-3m3-3 3-2" />
      <g transform="translate(1 -2)">{smile}</g>
    </g>
  </>,
);
