import { illustration, smile, sparkles } from "./shared/drawing";

export const GarlicIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M52 57Q36 62 39 43m70 14q15 6 14-14M67 80l-6 12-8-3m43-8 4 9 8-1"
    />
    <path
      className="cc-cream"
      d="M72 10l16-2q-5 19 13 25c28 10 15 49-5 46-9 7-24 7-33 0-27 2-30-39-3-47Q76 26 72 10Z"
    />
    <path d="M71 32q-16 10-12 30m29-31q17 12 13 31" />
    <g transform="translate(16 3) scale(.8)">{smile}</g>
    <path className="cc-red" d="M95 68q13 6 21-3l12 11q-17 13-35 0Z" />
    <path className="cc-red" d="M50 61q29 8 60-1l-1 11q-33 9-58 1Z" />
    <path className="cc-gold" d="m64 64 1 11m8-10 1 11m42-10 8 12" />
  </>,
);
