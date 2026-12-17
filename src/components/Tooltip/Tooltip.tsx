"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import "./Tooltip.css";

type TooltipProps = {
  /** Accessible name of the information button. */
  label: string;
  /** Non-interactive description; blank lines separate paragraphs. */
  text: string;
};

export function Tooltip({ label, text }: TooltipProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"hover" | "focus" | "pinned" | null>(null);
  const open = mode !== null;

  useLayoutEffect(() => {
    const anchor = root.current;
    const panel = tooltip.current;
    const body = content.current;
    if (!open || !anchor || !panel || !body) return;
    body.scrollTop = 0;

    // Measure in viewport pixels, then position relative to the trigger,
    // including when its parent is zoomed.
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const scale = rect.width / anchor.offsetWidth;
      const gutter = 12;
      const width = document.documentElement.clientWidth;
      panel.style.maxWidth = `${(width - 2 * gutter) / scale}px`;
      const size = panel.getBoundingClientRect();
      const center = rect.left + (rect.width - size.width) / 2;
      const left = Math.max(
        gutter,
        Math.min(center, width - gutter - size.width),
      );
      panel.style.left = `${(left - rect.left) / scale}px`;
      const below = window.innerHeight - rect.bottom - gutter;
      const above = rect.top - gutter;
      const gap = panel.offsetHeight - body.offsetHeight;
      const useAbove =
        above > below && below < (body.scrollHeight + gap) * scale;
      panel.classList.toggle("cc-tooltip-above", useAbove);
      // At high zoom the text can be taller than either side of the button.
      const available = (useAbove ? above : below) / scale - gap;
      body.style.maxHeight = `${Math.max(0, available)}px`;
    };
    const dismiss = (event: PointerEvent) => {
      if (!anchor.contains(event.target as Node)) setMode(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMode(null);
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open, text]);

  return (
    <span
      ref={root}
      className="cc-tooltip"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !open) setMode("hover");
      }}
      onPointerLeave={() => {
        if (mode === "hover") setMode(null);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onKeyDown={(event) => {
          const body = content.current;
          if (!open || !body || body.scrollHeight <= body.clientHeight) return;
          // Scroll long descriptions without moving focus off the trigger.
          const step = body.clientHeight * 0.8;
          if (event.key === "ArrowDown" || event.key === "PageDown") {
            body.scrollTop += step;
          } else if (event.key === "ArrowUp" || event.key === "PageUp") {
            body.scrollTop -= step;
          } else {
            return;
          }
          event.preventDefault();
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setMode("focus");
        }}
        onClick={() => setMode(mode === "pinned" ? null : "pinned")}
        onBlur={() => setMode(null)}
      >
        <span aria-hidden="true">i</span>
      </button>
      <span
        id={id}
        role="tooltip"
        ref={tooltip}
        hidden={!open}
        className="cc-tooltip-panel"
      >
        <span ref={content}>{text}</span>
      </span>
    </span>
  );
}
