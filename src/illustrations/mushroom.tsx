import { illustration, smile, sparkles } from "./shared/drawing";

export const MushroomIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M64 78l-9 12-7-4m44-9 11 10 9-6m-58-9q-13 0-15-13m65 9q17 2 18-16"
    />
    <g transform="rotate(6 80 53)">
      <path
        className="cc-cream"
        d="M59 40q8 11-4 27-11 20 26 18 36 0 24-18-9-14-6-24Z"
      />
      <path
        className="cc-red"
        d="M39 40C54 0 106 2 120 40Q128 53 81 48 29 55 39 40Z"
      />
      <path
        className="cc-cream"
        d="M55 34q7-14 13-7 5 9-13 7ZM79 14q12 1 12 9-18 6-12-9Zm14 21q6-10 14 2-3 6-14-2Z"
      />
      <g transform="translate(0 5) scale(1 .98)">{smile}</g>
    </g>
  </>,
);
