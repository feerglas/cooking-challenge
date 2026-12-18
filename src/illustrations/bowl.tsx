import { illustration, smile, sparkles } from "./shared/drawing";

export const BowlIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M48 62q-13 7-16-8m80 8q15 4 17-11M39 22q4-8 11-9m49 0 12 6M63 80l-6 11-8-2m46-10 6 11 8-3"
    />
    <circle className="cc-red" cx="49" cy="32" r="10" />
    <circle className="cc-gold" cx="79" cy="16" r="10" />
    <circle className="cc-green" cx="112" cy="32" r="10" />
    <path d="M49 26l-4-3m4 3 4-4m25-11 4-4m30 18-2-5" />
    <path className="cc-mint" d="M39 46q41 4 82 0-8 39-41 38-34 2-41-38Z" />
    <g transform="translate(0 4)">{smile}</g>
  </>,
);
