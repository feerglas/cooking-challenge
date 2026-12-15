import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The pear in sunglasses of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function PearIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M65 78l-4 12h-9m36-11 4 13h8M55 63q-11-5-14-17m65 14q10 4 13-10"
      />
      <path
        className="cc-green"
        d="M80 24Q64 21 62 40c-1 9-19 15-14 31 5 20 60 22 65-2 3-16-14-18-17-34q-2-11-16-11Z"
      />
      <path className="cc-mint" d="M80 24Q81 4 104 10 96 26 80 24Z" />
      <path d="M80 24q0-9-7-14" />
      <path
        style={{ fill: "var(--pen)" }}
        d="M57 48h19q0 19-16 11Zm27 0h18q0 17-15 12Z"
      />
      <path d="M76 50q4-3 8 0m-8 16q6 5 12-2" />
      <path style={{ stroke: "var(--cream)" }} d="M64 54l2-2m25 2 2-2" />
    </svg>
  );
}
