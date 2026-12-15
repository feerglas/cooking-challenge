import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The strong broccoli of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function BroccoliIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 100"
      aria-hidden="true"
      focusable="false"
      className={["cc-art", props.className].filter(Boolean).join(" ")}
    >
      <path
        className="cc-flourish"
        d="M19 20l5 7m6-11 1 8m109-4-5 7m-6-11-1 8"
      />
      <path
        className="cc-flourish"
        d="M57 67Q32 71 34 45m69 21q23 5 22-21M70 82l-8 10h-8m36-10 8 10h8"
      />
      <path className="cc-green" d="M45 44q20 15 13 37 20 7 44 0-7-23 13-39Z" />
      <path
        className="cc-mint"
        d="M60 48C36 46 38 20 59 22c1-17 35-22 41 0 23-3 26 30 0 26q-10 7-20-1-14 8-20 1Z"
      />
      <path d="M59 22q6 0 9 5m32-5q-7 1-8 6" />
      <g transform="translate(16 15) scale(.8)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
      <g>
        <path className="cc-flourish" d="M21 45h26" />
        <rect className="cc-gold" x="18" y="36" width="9" height="18" rx="3" />
        <rect className="cc-gold" x="41" y="36" width="9" height="18" rx="3" />
      </g>
      <g transform="translate(91 0)">
        <path className="cc-flourish" d="M21 45h26" />
        <rect className="cc-gold" x="18" y="36" width="9" height="18" rx="3" />
        <rect className="cc-gold" x="41" y="36" width="9" height="18" rx="3" />
      </g>
    </svg>
  );
}
