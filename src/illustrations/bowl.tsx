import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The juggling fruit bowl of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function BowlIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M48 62q-13 7-16-8m80 8q15 4 17-11M39 22q4-8 11-9m49 0 12 6M63 80l-6 11-8-2m46-10 6 11 8-3"
      />
      <circle className="cc-red" cx="49" cy="32" r="10" />
      <circle className="cc-gold" cx="79" cy="16" r="10" />
      <circle className="cc-green" cx="112" cy="32" r="10" />
      <path d="M49 26l-4-3m4 3 4-4m25-11 4-4m30 18-2-5" />
      <path className="cc-mint" d="M39 46q41 4 82 0-8 39-41 38-34 2-41-38Z" />
      <g transform="translate(0 4)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
    </svg>
  );
}
