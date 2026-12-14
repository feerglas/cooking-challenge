import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The waving basil of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function BasilIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M57 65Q39 78 36 54l-5-3m5 3 5-6m62 16q14 6 20-8"
      />
      <path
        className="cc-mint"
        d="M79 45C39 50 44 16 44 16q36 0 35 29ZM79 46Q81 12 116 18q-3 34-37 28Z"
      />
      <path className="cc-green" d="M79 46Q56 26 80 5q21 24-1 41Z" />
      <path d="M79 46l-21-17m22 17 21-16m-22 15 1-24" />
      <path className="cc-gold" d="M52 44l56-1-6 36q-3 12-41 7Z" />
      <path className="cc-red" d="M49 43q31-3 62 0l-1 9-60 1Z" />
      <g transform="translate(8 13) scale(.9)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
      <path className="cc-flourish" d="M68 87v7h-7m30-7 3 6 7-2" />
    </svg>
  );
}
