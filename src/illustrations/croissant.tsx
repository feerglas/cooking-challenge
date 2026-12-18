import { illustration, smile, sparkles } from "./shared/drawing";

export const CroissantIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M71 18l-2-8m14 7 3-10m-23 66-11 9-6-5m48-3 11 9 7-5"
    />
    <path
      className="cc-cream"
      d="M54 54C25 50 29 31 33 31q-6-30 21-9l12 17Zm52 0c29-4 25-23 21-23q6-30-21-9L94 39Z"
    />
    <path d="m33 31 12 6m82-6-12 6" />
    <path className="cc-gold" d="M38 68Q25 12 80 44q59-33 42 25l-22-10H58Z" />
    <path
      className="cc-gold"
      d="M43 38q8-11 25 6l4 27Q46 73 43 38Zm74 0q-8-11-25 6l-4 27q26 2 29-33Z"
    />
    <path className="cc-gold" d="M57 41q22-10 46 0l-6 32q-17 9-34 0Z" />
    <g transform="translate(16 10) scale(.8)">{smile}</g>
  </>,
);
