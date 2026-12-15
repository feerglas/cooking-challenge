import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The party cupcake of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function CupcakeIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 100"
      aria-hidden="true"
      focusable="false"
      className={["cc-art", props.className].filter(Boolean).join(" ")}
    >
      <g className="cc-flourish">
        <path d="M17 34q8 0 9-10 0 9 8 10-8 1-9 10-1-9-8-10ZM128 63l8-6m-5 13 10-1M25 76l-9 4" />
      </g>
      <path
        className="cc-flourish"
        d="M52 61Q32 63 35 43m73 18q20 2 17-19M69 82l-7 9h-7m38-9 8 8 6-5M47 18l4 6m62-9-6 8m9 7 8-3"
      />
      <path className="cc-gold" d="M49 47h62l-8 35q-19 6-46 0Z" />
      <path
        className="cc-cream"
        d="M48 51q-13-14 7-18-1-11 15-11l21 1q14 1 14 11 18 7 5 17-10 7-19 0-12 8-22 0-12 7-21 0Z"
      />
      <path d="M55 33q16 2 29-4m21 5-11 4" />
      <path className="cc-red" d="M69 25 87 8l5 19Z" />
      <circle className="cc-mint" cx="87" cy="9" r="5" />
      <g transform="translate(16 18) scale(.8)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
    </svg>
  );
}
