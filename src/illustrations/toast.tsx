import { illustration, smile, sparkles } from "./shared/drawing";

export const ToastIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M53 54Q32 56 36 39m72 14q16 8 17-10M67 75l-8 17-8-2m42-15 13 10 7-8"
    />
    <g transform="rotate(8 80 50)">
      <path
        className="cc-gold"
        d="M49 42C26 18 62 7 80 18c27-11 52 6 31 25l2 31q-2 10-32 7l-29 1q-8-1-5-13Z"
      />
      <path className="cc-cream" d="M56 39Q35 18 80 25q43-7 24 15l2 33-51 1Z" />
      <path className="cc-gold" d="m65 17 25-9 9 15-25 9Z" />
      <g transform="translate(0 -5)">{smile}</g>
    </g>
  </>,
);
