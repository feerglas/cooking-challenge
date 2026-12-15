import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The flying croissant of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function CroissantIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M71 18l-2-8m14 7 3-10m-23 66-11 9-6-5m48-3 11 9 7-5"
      />
      <path
        className="cc-cream"
        d="M54 54C25 50 29 31 33 31q-6-30 21-9l12 17Zm52 0c29-4 25-23 21-23q6-30-21-9L94 39Z"
      />
      <path d="m33 31 12 6m82-6-12 6" />
      <path className="cc-gold" d="M38 68Q25 12 80 44q59-33 42 25l-22-10H58Z" />
      <path
        className="cc-gold"
        d="M43 38q8-11 25 6l4 27Q46 73 43 38Zm74 0q-8-11-25 6l-4 27q26 2 29-33Z"
      />
      <path className="cc-gold" d="M57 41q22-10 46 0l-6 32q-17 9-34 0Z" />
      <g transform="translate(16 10) scale(.8)">
        <path className="cc-eyes" d="M68 55v3m23-4v3" />
        <path d="M74 61q6 9 12-1" />
        <path className="cc-cheeks" d="M60 62h3m33-1h3" />
      </g>
    </svg>
  );
}
