import { illustration, sparkles } from "./shared/drawing";

export const AppleIllustration = illustration(
  <>
    {sparkles}
    <path className="cc-flourish" d="M66 80l-4 12h-8m40-12 4 12h8" />
    <path className="cc-red" d="M79 24C30 4 36 88 79 78c45 13 54-76 0-54Z" />
    <path className="cc-green" d="M79 24Q75 5 53 8q4 16 26 16Z" />
    <path d="M80 24q1-11 9-16" />
    <circle className="cc-cream" cx="66" cy="40" r="10" />
    <circle className="cc-cream" cx="94" cy="40" r="10" />
    <path d="M76 40q4-3 8 0m-9 10q5 6 10 0" />
    <path className="cc-eyes" d="M68 42v2m24-2v2" />
    <path
      className="cc-mint"
      d="M45 54q21-1 35 8 15-10 35-8l-4 25q-16-2-31 6-15-7-31-6Z"
    />
    <path d="M80 63v21m-24-22 13 3m22 0 13-3" />
    <path className="cc-flourish" d="M46 51Q27 64 50 69m64-18q19 13-4 18" />
  </>,
);
