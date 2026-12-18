"use client";

import { useTranslations } from "next-intl";
import {
  type KeyboardEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Check } from "@/components/Check/Check";
import { CourseIllustration } from "@/components/CourseIllustration/CourseIllustration";
import type { CharacterId } from "@/illustrations/roster";
import "./CourseIllustrationChooser.css";

export type IllustrationChoice = "auto" | CharacterId;

export interface CourseIllustrationChooserProps {
  className?: string;
  value: IllustrationChoice;
  roster: readonly CharacterId[];
  onPick: (choice: IllustrationChoice) => void;
}

function fitMenu(anchor: HTMLElement, menu: HTMLElement) {
  const { top, bottom } = anchor.getBoundingClientRect();
  const clearance = 8 + 16; // Gap next to the field plus the viewport gutter.
  const above = Math.max(top - clearance, 0);
  const below = Math.max(window.innerHeight - bottom - clearance, 0);
  const flip = below < 128 && below < above;
  menu.style.maxHeight = `${flip ? above : below}px`;
  menu.classList.toggle("cc-chooser-options--above", flip);
}

function reveal(menu: HTMLElement, item: HTMLElement) {
  // Scrolling the document to a distant radio would move the entire form.
  item.focus({ preventScroll: true });
  const bounds = menu.getBoundingClientRect();
  const { top, bottom } = item.getBoundingClientRect();
  if (top < bounds.top) menu.scrollTop += top - bounds.top;
  else if (bottom > bounds.bottom) menu.scrollTop += bottom - bounds.bottom;
}

function destination(key: string, current: number, count: number) {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
    case "ArrowRight":
      return (current + 1) % count;
    case "ArrowUp":
    case "ArrowLeft":
      return (current + count - 1) % count;
    default:
      return null;
  }
}

export function CourseIllustrationChooser({
  value,
  roster,
  onPick,
  className,
}: CourseIllustrationChooserProps) {
  const ui = useTranslations("ui");
  const character = useTranslations("ui.characterNames");
  const id = useId();
  const label = `${id}-label`;
  const selection = `${id}-selection`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const choices: IllustrationChoice[] = ["auto", ...roster];
  // A closed disclosure has no tab stop. Reopen at the controlled value,
  // even if the parent hasn't accepted a previous keyboard selection.
  const [cursor, move] = useState<number | null>(null);
  const expanded = cursor !== null;

  useLayoutEffect(() => {
    const anchor = root.current;
    const menu = list.current;
    if (!expanded || !menu || !anchor) return;

    const update = () => fitMenu(anchor, menu);
    update();
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("scroll", update, { capture: true, signal });
    window.addEventListener("resize", update, { signal });
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.composedPath().includes(anchor)) move(null);
      },
      { signal },
    );
    return () => listeners.abort();
  }, [expanded]);

  useLayoutEffect(() => {
    const menu = list.current;
    if (!menu || cursor === null) return;
    const active = menu.querySelector<HTMLButtonElement>('[tabindex="0"]');
    if (active) reveal(menu, active);
  }, [cursor]);

  function close() {
    move(null);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (cursor === null) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    const index = destination(event.key, cursor, choices.length);
    if (index === null) return;
    event.preventDefault();
    // Focus commits the roving tab stop before notifying the course.
    const next = event.currentTarget.children.item(index);
    if (next instanceof HTMLButtonElement) next.focus();
    const choice = choices[index];
    if (choice !== value) onPick(choice);
  }

  function name(choice: IllustrationChoice) {
    return choice === "auto" ? ui("illustrationAuto") : character(choice);
  }

  return (
    <div
      ref={root}
      className={className ? `cc-chooser ${className}` : "cc-chooser"}
    >
      <div className="cc-chooser-field">
        <span className="cc-chooser-label" id={label}>
          {ui("illustration")}
        </span>
        <button
          className="cc-chooser-trigger"
          type="button"
          ref={trigger}
          aria-controls={expanded ? id : undefined}
          aria-expanded={expanded}
          aria-labelledby={`${label} ${selection}`}
          onClick={() => move(expanded ? null : choices.indexOf(value))}
        >
          {value !== "auto" && <CourseIllustration size="thumb" id={value} />}
          <span id={selection}>{name(value)}</span>
          <span aria-hidden="true" className="cc-chooser-chevron" />
        </button>
      </div>
      {expanded && (
        <div
          className="cc-chooser-options"
          role="radiogroup"
          id={id}
          aria-labelledby={label}
          onKeyDown={navigate}
          ref={list}
        >
          {choices.map((choice, index) => (
            <button
              className="cc-chooser-option"
              key={choice}
              role="radio"
              type="button"
              tabIndex={cursor === index ? 0 : -1}
              aria-checked={value === choice}
              onFocus={() => move(index)}
              onClick={() => {
                close();
                onPick(choice);
              }}
            >
              {choice !== "auto" && (
                <CourseIllustration size="thumb" id={choice} />
              )}
              {name(choice)}
              {value === choice && (
                <span className="cc-chooser-check">
                  <Check />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
