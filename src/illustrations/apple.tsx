import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The reading apple of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function AppleIllustration(props: SVGProps<SVGSVGElement>) {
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
    </svg>
  );
}
