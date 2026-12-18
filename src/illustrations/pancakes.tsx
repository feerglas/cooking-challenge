import { illustration, smile, sparkles } from "./shared/drawing";

export const PancakesIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M46 57Q32 65 31 48m83 9q15 3 13-14M66 82l-4 10h-8m40-10 4 10h8M63 15l-5-4m40 5 5-6"
    />
    <path
      className="cc-gold"
      d="M44 65Q29 85 79 85q54 0 37-21ZM43 48Q29 72 79 71q54 0 38-24Z"
    />
    <path className="cc-gold" d="M40 39c1-15 78-15 80 0l-1 13q-7 13-78 4Z" />
    <path
      className="cc-cream"
      d="M40 39c3-14 76-16 80 0q-2 7-13 6v9q-6 7-9-2v-7l-41-1q-6 10-10-1Z"
    />
    <circle className="cc-red" cx="80" cy="22" r="10" />
    <path d="M81 15q0-8 9-9" />
    <g transform="translate(0 -6)">{smile}</g>
  </>,
);
