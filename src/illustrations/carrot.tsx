import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The skating carrot of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function CarrotIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M37 65h-14m18 6H31m27-14Q40 55 40 44m59 7q12 8 21-5M61 68l-6 12m33-14 10 14"
      />
      <path
        className="cc-mint"
        d="M94 30Q79 4 95 8l7 13Q111-4 117 9l-8 15q27-15 18 2l-20 9Z"
      />
      <path className="cc-red" d="M48 75Q35 70 71 31q19-22 36 1 21 27-59 43Z" />
      <path d="m62 43 7 5m-17 8 6 4m25 4-4-6M83 42q3 6 9-1" />
      <path className="cc-eyes" d="M77 36v2m19-4v2" />
      <path
        className="cc-gold"
        d="M49 78h9q12 0 9 8H47Zm42 0h11q12-1 10 8H90Z"
      />
      <path className="cc-eyes" d="M51 91h1m10 0h1m32 0h1m10 0h1" />
    </svg>
  );
}
