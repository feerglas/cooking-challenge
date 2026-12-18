import { illustration, sparkles } from "./shared/drawing";

export const PearIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M65 78l-4 12h-9m36-11 4 13h8M55 63q-11-5-14-17m65 14q10 4 13-10"
    />
    <path
      className="cc-green"
      d="M80 24Q64 21 62 40c-1 9-19 15-14 31 5 20 60 22 65-2 3-16-14-18-17-34q-2-11-16-11Z"
    />
    <path className="cc-mint" d="M80 24Q81 4 104 10 96 26 80 24Z" />
    <path d="M80 24q0-9-7-14" />
    <path
      style={{ fill: "var(--pen)" }}
      d="M57 48h19q0 19-16 11Zm27 0h18q0 17-15 12Z"
    />
    <path d="M76 50q4-3 8 0m-8 16q6 5 12-2" />
    <path style={{ stroke: "var(--cream)" }} d="M64 54l2-2m25 2 2-2" />
  </>,
);
