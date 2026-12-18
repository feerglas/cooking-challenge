import { illustration, smile, sparkles } from "./shared/drawing";

export const DumplingIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M51 60Q39 67 32 47m76 12q16 5 20-13M64 79l-6 12h-8m45-11 5 11h8"
    />
    <g transform="rotate(-19 32 48)">
      <path
        className="cc-gold"
        d="M30 53V31c-12-6-4-24 2-23 10 0 12 20 2 23v22Z"
      />
    </g>
    <g transform="rotate(19 128 48)">
      <path
        className="cc-gold"
        d="M126 53V31c-12-6-4-24 2-23 10 0 12 20 2 23v22Z"
      />
    </g>
    <path
      className="cc-cream"
      d="M44 60Q45 42 68 30L56 17q8-8 18 0 7-18 15 0 8-7 15 0L92 30q26 12 25 32c-1 30-75 30-73-2Z"
    />
    <path d="m68 30-9 12m16-12-3 9m19-9 10 12m-16-12 3 8" />
    <path className="cc-mint" d="M66 24q15 4 28 0l1 7q-15 4-30 0Z" />

    {smile}
  </>,
);
