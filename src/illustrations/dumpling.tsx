import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The dumpling with spoons of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function DumplingIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M51 60Q39 67 32 47m76 12q16 5 20-13M64 79l-6 12h-8m45-11 5 11h8"
      />
      <g transform="rotate(-19 32 48)">
        <path
          className="cc-gold"
          d="M30 53V31c-12-6-4-24 2-23 10 0 12 20 2 23v22Z"
        />
      </g>
      <g transform="rotate(19 128 48)">
        <path
          className="cc-gold"
          d="M126 53V31c-12-6-4-24 2-23 10 0 12 20 2 23v22Z"
        />
      </g>
      <path
        className="cc-cream"
        d="M44 60Q45 42 68 30L56 17q8-8 18 0 7-18 15 0 8-7 15 0L92 30q26 12 25 32c-1 30-75 30-73-2Z"
      />
      <path d="m68 30-9 12m16-12-3 9m19-9 10 12m-16-12 3 8" />
      <path className="cc-mint" d="M66 24q15 4 28 0l1 7q-15 4-30 0Z" />

      <path className="cc-eyes" d="M68 55v3m23-4v3" />
      <path d="M74 61q6 9 12-1" />
      <path className="cc-cheeks" d="M60 62h3m33-1h3" />
    </svg>
  );
}
