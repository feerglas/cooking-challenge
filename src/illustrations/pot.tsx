import { illustration, sparkles } from "./shared/drawing";

export const PotIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M45 35q-7-5-2-11m55 11c-8-7 10-8 5-17m8 19q9-6 3-13m-47 9-6 4"
    />
    <g transform="rotate(-14 69 21)">
      <path className="cc-gold" d="M62 18Q55 5 69 7t6 11Z" />
      <path className="cc-mint" d="M36 26Q66 5 101 26q-27 4-65 0Z" />
    </g>
    <path
      className="cc-gold"
      d="M51 49Q24 40 31 55l18 7Zm59 0q27-12 20 4l-20 10Z"
    />
    <path
      className="cc-mint"
      d="M43 43q34 2 74-1l-5 31q-2 18-35 15-29 2-31-17Z"
    />
    <path d="M42 43q35-4 76-1M61 87v4h8m30-5v5h-7" />
    <path d="M62 60q4-8 9-1m17 0q5-7 10 0" />
    <path className="cc-red" d="M73 63q9 3 16 0-7 19-16 0Z" />
    <path className="cc-cheeks" d="M58 66h4m35-1h4" />
  </>,
);
