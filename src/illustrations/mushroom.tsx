import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The dancing mushroom of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function MushroomIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M64 78l-9 12-7-4m44-9 11 10 9-6m-58-9q-13 0-15-13m65 9q17 2 18-16"
      />
      <g transform="rotate(6 80 53)">
        <path
          className="cc-cream"
          d="M59 40q8 11-4 27-11 20 26 18 36 0 24-18-9-14-6-24Z"
        />
        <path
          className="cc-red"
          d="M39 40C54 0 106 2 120 40Q128 53 81 48 29 55 39 40Z"
        />
        <path
          className="cc-cream"
          d="M55 34q7-14 13-7 5 9-13 7ZM79 14q12 1 12 9-18 6-12-9Zm14 21q6-10 14 2-3 6-14-2Z"
        />
        <g transform="translate(0 5) scale(1 .98)">
          <path className="cc-eyes" d="M68 55v3m23-4v3" />
          <path d="M74 61q6 9 12-1" />
          <path className="cc-cheeks" d="M60 62h3m33-1h3" />
        </g>
      </g>
    </svg>
  );
}
