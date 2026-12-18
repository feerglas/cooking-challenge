import { illustration, smile, sparkles } from "./shared/drawing";

export const CupcakeIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M52 61Q32 63 35 43m73 18q20 2 17-19M69 82l-7 9h-7m38-9 8 8 6-5M47 18l4 6m62-9-6 8m9 7 8-3"
    />
    <path className="cc-gold" d="M49 47h62l-8 35q-19 6-46 0Z" />
    <path
      className="cc-cream"
      d="M48 51q-13-14 7-18-1-11 15-11l21 1q14 1 14 11 18 7 5 17-10 7-19 0-12 8-22 0-12 7-21 0Z"
    />
    <path d="M55 33q16 2 29-4m21 5-11 4" />
    <path className="cc-red" d="M69 25 87 8l5 19Z" />
    <circle className="cc-mint" cx="87" cy="9" r="5" />
    <g transform="translate(16 18) scale(.8)">{smile}</g>
  </>,
);
