import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The pancakes with a cherry of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function PancakesIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M46 57Q32 65 31 48m83 9q15 3 13-14M66 82l-4 10h-8m40-10 4 10h8M63 15l-5-4m40 5 5-6"
      />
      <path
        className="cc-gold"
        d="M44 65Q29 85 79 85q54 0 37-21ZM43 48Q29 72 79 71q54 0 38-24Z"
      />
      <path className="cc-gold" d="M40 39c1-15 78-15 80 0l-1 13q-7 13-78 4Z" />
      <path
        className="cc-cream"
        d="M40 39c3-14 76-16 80 0q-2 7-13 6v9q-6 7-9-2v-7l-41-1q-6 10-10-1Z"
      />
      <circle className="cc-red" cx="80" cy="22" r="10" />
      <path d="M81 15q0-8 9-9" />
      <g transform="translate(0 -6)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
    </svg>
  );
}
