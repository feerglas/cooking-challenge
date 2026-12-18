import { illustration, sparkles } from "./shared/drawing";

export const MelonIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M48 68Q32 71 30 57m80 11q15-6 10-19M46 87q9-8 18 0t17 0 17 0 17 0"
    />
    <path className="cc-mint" d="M31 37q47 6 98 0C116 96 45 94 31 37Z" />
    <path className="cc-cream" d="M37 38q45 5 86 0C111 86 49 85 37 38Z" />
    <path className="cc-red" d="M43 38q38 4 74 0C105 79 55 78 43 38Z" />
    <path className="cc-cream" d="M59 37q-16-25 5-23 10-14 21 0 22-1 6 23Z" />
    <path className="cc-mint" d="M56 29h38l-1 9H58Z" />
    <path className="cc-eyes" d="M70 50v2m20-2v2" />
    <path d="M75 55q5 9 11 0M55 45l2 3m45 1 2-4" />
  </>,
);
