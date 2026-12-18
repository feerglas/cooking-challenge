import { illustration, smile } from "./shared/drawing";

export const TacoIllustration = illustration(
  <>
    <path className="cc-flourish" d="M9 12l-4 6m27-9 5 8m114-5 4 6m-27-9-5 8" />
    <path
      className="cc-flourish"
      d="M47 61Q34 68 29 50m84 9q13 6 18-9M65 76l-9 13-7-4m45-8 10 12 7-5"
    />
    <g transform="rotate(-24 29 49)">
      <path
        className="cc-gold"
        d="M27 53V35c-13-6-7-28 2-28 11 0 14 23 2 28v18Z"
      />
      <path className="cc-red" d="M20 18h19v8H20Z" />
    </g>
    <g transform="translate(160 0) scale(-1 1)">
      <g transform="rotate(-24 29 49)">
        <path
          className="cc-gold"
          d="M27 53V35c-13-6-7-28 2-28 11 0 14 23 2 28v18Z"
        />
        <path className="cc-red" d="M20 18h19v8H20Z" />
      </g>
    </g>
    <path
      className="cc-green"
      d="M39 68Q29 54 43 49q-5-17 10-17 2-15 18-9 9-16 22-1 18-6 20 16 13 2 7 23Z"
    />
    <circle className="cc-red" cx="57" cy="42" r="10" />
    <circle className="cc-red" cx="94" cy="33" r="9" />
    <path className="cc-gold" d="M38 75C39 18 117 12 122 74q-34 6-84 1Z" />
    <g transform="translate(0 -2)">{smile}</g>
    <path d="m48 65 2-3m57-5 2 4m-4 6h1" />
  </>,
);
