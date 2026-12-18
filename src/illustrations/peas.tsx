import { illustration, sparkles } from "./shared/drawing";

export const PeasIllustration = illustration(
  <>
    {sparkles}
    <path
      className="cc-flourish"
      d="M42 24v-9l13-3v10m-13 2q-8-1-6 4 6 3 6-4m13-2q-8-1-6 4 6 3 6-4M116 23V10l8 5m-8 8q-8-1-6 4 6 3 6-4"
    />
    <path className="cc-mint" d="M29 49Q84 30 132 45 93 118 29 49Z" />
    <circle className="cc-green" cx="53" cy="49" r="17" />
    <circle className="cc-green" cx="81" cy="38" r="18" />
    <circle className="cc-green" cx="109" cy="46" r="17" />
    <path d="M44 46q3-5 6 0m6-1q3-5 6 0m10-11q3-5 6 0m6 0q3-5 6 0m10 9q3-5 6 0m6 0q3-5 6 0" />
    <g style={{ fill: "var(--pen)" }}>
      <ellipse cx="53" cy="52" rx="2" ry="3" />
      <ellipse cx="81" cy="42" rx="3" ry="5" />
      <ellipse cx="109" cy="50" rx="2" ry="3" />
    </g>
    <path className="cc-mint" d="M27 49q55 31 107-5-11 37-55 37-40-1-52-32Z" />
    <path d="M134 44q12-11 9-17-6-6-7 4" />
  </>,
);
