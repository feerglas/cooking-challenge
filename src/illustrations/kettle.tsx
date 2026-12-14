import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The whistling kettle of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function KettleIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M34 31q-8-6-1-15m9 15q-6-5 0-11M56 19V9l10 4m-10 6q-9-2-6 4 6 3 6-4M69 82l-4 10h-8m42-10 7 8 6-4"
      />
      <path
        className="cc-gold"
        d="M102 39c38-21 39 35 7 31v-9c19 0 18-29-4-14Z"
      />
      <path
        className="cc-mint"
        d="M58 53Q43 51 43 36l-17 2Q41 46 44 64l12 8Z"
      />
      <path className="cc-red" d="M61 35Q36 81 64 84q62 9 51-23l-10-26Z" />
      <circle className="cc-gold" cx="83" cy="21" r="7" />
      <path className="cc-mint" d="M56 36q25-25 54-2-15 6-54 2Z" />
      <path d="M65 54q4 7 9 0m14 0q5 7 9-1" />
      <ellipse className="cc-cream" cx="80" cy="65" rx="5" ry="6" />
    </svg>
  );
}
