import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The high-fiving cherries of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function CherriesIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M35 62q-9-2-10-12m100 12q11-3 11-15M46 80l-6 9-6-4m24-4 5 11h6m33-11-4 11h-6m22-11 5 9 6-5M70 64q10-2 10-17 1 16 10 17m-15-23-4-4m14 4 4-4m-9 1v-6"
      />
      <path
        className="cc-red"
        d="M52 43C22 37 24 86 54 83c27-2 23-46-2-40Zm56 0C81 37 79 84 108 83c28 1 27-47 0-40Z"
      />
      <path d="M51 47Q54 24 82 13q24 10 26 34" />
      <path className="cc-green" d="M82 13Q60 0 44 15q22 10 38-2Z" />
      <path className="cc-eyes" d="M47 58v2m14-3v2m38-2v2m14-1v2" />
      <path d="M50 65q5 8 10-1m40 0q5 9 10 1" />
    </svg>
  );
}
