import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The skipping lemon of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function LemonIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M63 73Q62 91 47 84l1-6m42-4 12 14 8-4M50 61Q34 61 35 48m73 3q14 1 14-15l6-2m-6 2-4-6"
      />
      <g transform="rotate(-11 80 55)">
        <path
          className="cc-gold"
          d="M46 48Q72 7 113 42c12-1 14 11 5 16-12 32-57 32-74 6-13-1-12-15 2-16Z"
        />
        <path className="cc-green" d="M93 31Q90 9 65 11q6 22 28 20Z" />
        <path d="M94 31q4-9 12-10M54 50l2-3m3-3 3-2" />
        <g transform="translate(1 -2)">
          <path className="cc-eyes" d="M68 55v3m23-4v3" />
          <path d="M74 61q6 9 12-1" />
          <path className="cc-cheeks" d="M60 62h3m33-1h3" />
        </g>
      </g>
    </svg>
  );
}
