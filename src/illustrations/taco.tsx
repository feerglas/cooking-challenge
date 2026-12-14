import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The taco with maracas of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function TacoIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 100"
      aria-hidden="true"
      focusable="false"
      className={["cc-art", props.className].filter(Boolean).join(" ")}
    >
      <path
        className="cc-flourish"
        d="M9 12l-4 6m27-9 5 8m114-5 4 6m-27-9-5 8"
      />
      <path
        className="cc-flourish"
        d="M47 61Q34 68 29 50m84 9q13 6 18-9M65 76l-9 13-7-4m45-8 10 12 7-5"
      />
      <g transform="rotate(-24 29 49)">
        <path
          className="cc-gold"
          d="M27 53V35c-13-6-7-28 2-28 11 0 14 23 2 28v18Z"
        />
        <path className="cc-red" d="M20 18h19v8H20Z" />
      </g>
      <g transform="translate(160 0) scale(-1 1)">
        <g transform="rotate(-24 29 49)">
          <path
            className="cc-gold"
            d="M27 53V35c-13-6-7-28 2-28 11 0 14 23 2 28v18Z"
          />
          <path className="cc-red" d="M20 18h19v8H20Z" />
        </g>
      </g>
      <path
        className="cc-green"
        d="M39 68Q29 54 43 49q-5-17 10-17 2-15 18-9 9-16 22-1 18-6 20 16 13 2 7 23Z"
      />
      <circle className="cc-red" cx="57" cy="42" r="10" />
      <circle className="cc-red" cx="94" cy="33" r="9" />
      <path className="cc-gold" d="M38 75C39 18 117 12 122 74q-34 6-84 1Z" />
      <g transform="translate(0 -2)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
      <path d="m48 65 2-3m57-5 2 4m-4 6h1" />
    </svg>
  );
}
