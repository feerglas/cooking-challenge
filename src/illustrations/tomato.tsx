import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The bowing tomato of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function TomatoIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M65 78l-5 13-8-1m41-12 3 13 9-3M51 61q-14 3-15-10m74 6q11 0 15-13"
      />
      <g transform="rotate(-8 80 56)">
        <path
          className="cc-red"
          d="M78 30C31 12 26 87 72 84c13 7 46-6 45-31Q116 18 78 30Z"
        />
        <path
          className="cc-green"
          d="M78 28Q59 13 57 24l13 8-14 7 20-2 6 9 5-12 15-2-15-6 2-12-6-2Z"
        />
        <path className="cc-eyes" d="M66 54v3" />
        <path d="M88 56q4-6 9-1m-23 5q5 13 13 0Z" />
        <path className="cc-cream" d="M49 46l4-5" />
      </g>
    </svg>
  );
}
