import { illustration, sparkles } from "./shared/drawing";

export const EggIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-cream"
      d="M39 52Q32 27 65 27c23-26 54-10 50 17 32 32-8 45-33 38-26 13-69-2-43-30Z"
    />
    <circle className="cc-gold" cx="78" cy="51" r="26" />
    <path d="M62 48q5 7 10 0m12-1q5 7 10 0m-22 9q5 6 11 0" />
    <path className="cc-cheeks" d="M60 55h3m29 0h3" />
    <path
      className="cc-cream"
      d="M44 68q19-8 37 0t33-4q-1 19-31 15-23 7-39-11Z"
    />
    <path className="cc-flourish" d="M102 27h7l-7 8h7m6-24h11l-11 11h11" />
  </>,
);
