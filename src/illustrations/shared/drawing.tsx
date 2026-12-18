import type { ReactElement, SVGProps } from "react";

import "../illustration.css";

// Only the placement classes vary between uses of a drawing. Keep the
// artwork, view box and decorative semantics independent of its caller.
export function illustration(artwork: ReactElement) {
  return function Illustration({ className }: SVGProps<SVGSVGElement>) {
    return (
      <svg
        viewBox="0 0 160 100"
        aria-hidden="true"
        focusable="false"
        className={className ? `cc-art ${className}` : "cc-art"}
      >
        {artwork}
      </svg>
    );
  };
}

export const sparkles = (
  <g className="cc-flourish">
    <path d="M17 34q8 0 9-10 0 9 8 10-8 1-9 10-1-9-8-10ZM128 63l8-6m-5 13 10-1M25 76l-9 4" />
  </g>
);

export const smile = (
  <>
    <path className="cc-eyes" d="M68 55v3m23-4v3" />
    <path d="M74 61q6 9 12-1" />
    <path className="cc-cheeks" d="M60 62h3m33-1h3" />
  </>
);
