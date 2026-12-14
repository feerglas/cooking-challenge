import type { SVGProps } from "react";

import "./illustration.css";

/**
 * The toast in a butter beret of the shipped roster (doc-6, TASK-16): one
 * typed React SVG component, self-contained - every path inlined, no
 * element ids, no shared-defs references - so it renders many times on
 * one page without collisions. Decorative and aria-hidden; the size and
 * the scene wash arrive through the consuming component's props
 * (decision-3).
 */
export function ToastIllustration(props: SVGProps<SVGSVGElement>) {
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
        d="M53 54Q32 56 36 39m72 14q16 8 17-10M67 75l-8 17-8-2m42-15 13 10 7-8"
      />
      <g transform="rotate(8 80 50)">
        <path
          className="cc-gold"
          d="M49 42C26 18 62 7 80 18c27-11 52 6 31 25l2 31q-2 10-32 7l-29 1q-8-1-5-13Z"
        />
        <path
          className="cc-cream"
          d="M56 39Q35 18 80 25q43-7 24 15l2 33-51 1Z"
        />
        <path className="cc-gold" d="m65 17 25-9 9 15-25 9Z" />
        <g transform="translate(0 -5)">
          <path className="cc-eyes" d="M68 55v3m23-4v3" />
          <path d="M74 61q6 9 12-1" />
          <path className="cc-cheeks" d="M60 62h3m33-1h3" />
        </g>
      </g>
    </svg>
  );
}
