"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import "./Tooltip.css";

type TooltipProps = { text: string; label: string };
type Visibility = "closed" | "pointer" | "keyboard" | "pinned";
const margin = 12;

function position(
  anchor: HTMLElement,
  panel: HTMLElement,
  content: HTMLElement,
) {
  const button = anchor.getBoundingClientRect();
  // Bounds include CSS zoom, while offsets and assigned styles are local pixels.
  const zoom = button.width / anchor.offsetWidth;
  const rightLimit = document.documentElement.clientWidth - margin;
  panel.style.maxWidth = `${(rightLimit - margin) / zoom}px`;
  const { width } = panel.getBoundingClientRect();
  const centered = (button.left + button.right - width) / 2;
  const left = Math.max(margin, Math.min(rightLimit - width, centered));
  panel.style.left = `${(left - button.left) / zoom}px`;

  const spacing = panel.offsetHeight - content.offsetHeight;
  const roomBelow =
    (window.innerHeight - button.bottom - margin) / zoom - spacing;
  const roomAbove = (button.top - margin) / zoom - spacing;
  const flip = roomBelow < content.scrollHeight && roomAbove > roomBelow;
  panel.classList.toggle("cc-tooltip-above", flip);
  content.style.maxHeight = `${Math.max(0, flip ? roomAbove : roomBelow)}px`;
}

function scrollDescription(event: ReactKeyboardEvent, content: HTMLElement) {
  if (content.clientHeight >= content.scrollHeight) return;
  const down = event.key === "PageDown" || event.key === "ArrowDown";
  const up = event.key === "PageUp" || event.key === "ArrowUp";
  if (!up && !down) return;
  event.preventDefault();
  content.scrollTop += content.clientHeight * (down ? 0.8 : -0.8);
}

export function Tooltip({ text, label }: TooltipProps) {
  const description = useId();
  const wrapper = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const message = useRef<HTMLSpanElement>(null);
  const [visibility, show] = useState<Visibility>("closed");
  const visible = visibility !== "closed";

  useLayoutEffect(() => {
    if (!visible) return;
    const anchor = wrapper.current;
    const panel = bubble.current;
    const content = message.current;
    if (!anchor || !panel || !content) return;

    const update = () => position(anchor, panel, content);
    content.scrollTop = 0;
    update();

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener("scroll", update, { signal, capture: true });
    window.addEventListener("resize", update, { signal });
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") show("closed");
      },
      { signal },
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!anchor.contains(event.target as Node)) show("closed");
      },
      { signal },
    );
    return () => events.abort();
  }, [visible, text]);

  return (
    <span
      className="cc-tooltip"
      ref={wrapper}
      onPointerEnter={({ pointerType }) => {
        if (!visible && pointerType === "mouse") show("pointer");
      }}
      onPointerLeave={() => {
        if (visibility === "pointer") show("closed");
      }}
    >
      <button
        type="button"
        aria-describedby={description}
        aria-label={label}
        onFocus={({ currentTarget }) => {
          if (currentTarget.matches(":focus-visible")) show("keyboard");
        }}
        onBlur={() => show("closed")}
        onClick={() => show(visibility === "pinned" ? "closed" : "pinned")}
        onKeyDown={(event) => {
          if (visible && message.current)
            scrollDescription(event, message.current);
        }}
      >
        <span aria-hidden="true">i</span>
      </button>
      <span
        className="cc-tooltip-panel"
        hidden={!visible}
        ref={bubble}
        role="tooltip"
        id={description}
      >
        <span ref={message}>{text}</span>
      </span>
    </span>
  );
}
