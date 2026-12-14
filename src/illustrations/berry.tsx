import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The hula-hooping strawberry of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function BerryIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M50 42Q37 38 40 23m69 16q11 1 12-14M76 77l-9 13-8-3m25-11 9 15 8-1"
      />
      <g transform="rotate(-8 80 53)">
        <ellipse
          style={{ stroke: "var(--pen)" }}
          cx="80"
          cy="59"
          rx="53"
          ry="12"
          strokeWidth="8"
        />
        <ellipse
          style={{ stroke: "var(--lemon)" }}
          cx="80"
          cy="59"
          rx="53"
          ry="12"
          strokeWidth="4"
        />
        <path
          className="cc-red"
          d="M79 26Q38 14 51 53q30 61 59-4 9-34-31-23Z"
        />
        <path
          className="cc-mint"
          d="M78 24Q59 8 55 18l13 8-9 8 17-3 5 7 5-9 19 2-12-7 8-10q-13-2-20 8l-4-13Z"
        />
        <path className="cc-eyes" d="M68 45v2m23-2v2" />
        <path d="M74 50q6 10 12 0Z" />
        <path
          style={{ stroke: "var(--cream)" }}
          d="M59 41v2m42-2v2M65 56v2m30-1v2m-17 3 1 1"
        />
        <path strokeWidth="8" d="M27 59a53 12 0 0 0 106 0" />
        <path
          style={{ stroke: "var(--lemon)" }}
          strokeWidth="4"
          d="M27 59a53 12 0 0 0 106 0"
        />
      </g>
    </svg>
  );
}
