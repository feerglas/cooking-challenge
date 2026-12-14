import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The avocado hug of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function AvocadoIllustration(props: SVGProps<SVGSVGElement>) {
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
      <path className="cc-flourish" d="M66 81l-4 11-8-1m40-10 5 11 8-2" />
      <path
        className="cc-mint"
        d="M80 10c-24 0-18 22-31 38-23 33 23 48 50 38 25-9 19-30 8-43C99 30 101 10 80 10Z"
      />
      <path
        className="cc-green"
        d="M80 17c-16 0-14 21-25 35-17 23 13 35 38 29 22-5 19-22 8-35-8-11-7-29-21-29Z"
      />
      <path d="M66 39q4-7 8-1m12 0q4-7 8 0m-19 5q5 7 10 0" />
      <path className="cc-red" d="M80 57c-14-17-33 2 0 21 32-20 15-37 0-21Z" />
      <path d="M49 56q7 14 20 9m42-9q-8 15-20 9" />
    </svg>
  );
}
