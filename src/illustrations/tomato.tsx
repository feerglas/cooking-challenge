import { illustration, sparkles } from "./shared/drawing";

export const TomatoIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M65 78l-5 13-8-1m41-12 3 13 9-3M51 61q-14 3-15-10m74 6q11 0 15-13"
    />
    <g transform="rotate(-8 80 56)">
      <path
        className="cc-red"
        d="M78 30C31 12 26 87 72 84c13 7 46-6 45-31Q116 18 78 30Z"
      />
      <path
        className="cc-green"
        d="M78 28Q59 13 57 24l13 8-14 7 20-2 6 9 5-12 15-2-15-6 2-12-6-2Z"
      />
      <path className="cc-eyes" d="M66 54v3" />
      <path d="M88 56q4-6 9-1m-23 5q5 13 13 0Z" />
      <path className="cc-cream" d="M49 46l4-5" />
    </g>
  </>,
);
