"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";

import { Check } from "../Check/Check";
import { CourseIllustration } from "../CourseIllustration/CourseIllustration";
import { washFor, type CharacterId } from "../../illustrations/roster";

import "./CourseIllustrationChooser.css";

/** The current illustration choice of one course. */
export type IllustrationChoice = CharacterId | "auto";

export interface CourseIllustrationChooserProps {
  /**
   * The roster this chooser offers, in order; it arrives as a prop from
   * the single source module (decision-3), so the component pulls no
   * list of its own.
   */
  roster: readonly CharacterId[];
  /** The course's current choice; auto is the default (DRAFT-9). */
  value: IllustrationChoice;
  /** Called with the picked choice; the write stores it (DRAFT-9). */
  onPick: (choice: IllustrationChoice) => void;
  className?: string;
}

/**
 * The illustration chooser inside the course fieldset (TASK-16): the
 * labelled disclosure the accepted design adds after the ingredient
 * controls. Presentational: the roster and the current choice arrive
 * through props. Auto shows no thumbnail - the pick happens at the
 * creation write; every option is a 44 px radio, and nothing depends on
 * hover.
 */
export function CourseIllustrationChooser({
  roster,
  value,
  onPick,
  className,
}: CourseIllustrationChooserProps) {
  const t = useTranslations("ui");
  const tName = useTranslations("ui.characterNames");

  const [open, setOpen] = useState(false);
  const labelId = useId();
  const valueId = useId();
  const helperId = useId();
  const optionsId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const optionsRef = useRef<Array<HTMLButtonElement | null>>([]);

  // The full option order: Auto first, then the roster that arrived.
  const options: readonly IllustrationChoice[] = ["auto", ...roster];
  const checkedIndex = options.indexOf(value);
  // The roving tab stop: null whenever the menu is closed, so the
  // checked option holds it by default; keyboard and focus events move
  // it while the menu is open, and closing hands it back.
  const [rovingIndex, setRovingIndex] = useState<number | null>(null);
  const activeIndex = rovingIndex ?? checkedIndex;

  useEffect(() => {
    if (open) {
      optionsRef.current[activeIndex]?.focus();
    }
  }, [open, activeIndex]);

  // A tap outside the chooser closes the menu, the same courtesy the
  // language switcher learned from its ux round.
  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setRovingIndex(null);
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setRovingIndex(null);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const pick = (choice: IllustrationChoice) => {
    close();
    onPick(choice);
  };

  // The radiogroup keyboard pattern, shared with the switcher: Escape
  // closes onto the disclosure, arrows and Home/End move the roving
  // tab stop.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      next = (activeIndex + 1) % options.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      next = (activeIndex - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = options.length - 1;
    }
    if (next !== null) {
      event.preventDefault();
      setRovingIndex(next);
      optionsRef.current[next]?.focus();
      // APG radio group: arrow keys move and select the radio. The
      // controlled parent updates `value`; the menu stays open.
      const nextOption = options[next];
      if (nextOption !== value) {
        onPick(nextOption);
      }
    }
  };

  return (
    <div
      className={["cc-chooser", className].filter(Boolean).join(" ")}
      ref={rootRef}
    >
      {/* The closed chooser on the accepted space-between row: label
          left, compact trigger right. */}
      <div className="cc-chooser-field">
        <span id={labelId} className="cc-chooser-label">
          {t("illustration")}
        </span>
        <button
          ref={triggerRef}
          type="button"
          className="cc-chooser-trigger"
          aria-labelledby={`${labelId} ${valueId}`}
          aria-describedby={helperId}
          aria-expanded={open}
          aria-controls={open ? optionsId : undefined}
          onClick={() => {
            if (open) {
              setRovingIndex(null);
            }
            setOpen(!open);
          }}
        >
          {value === "auto" ? (
            <span id={valueId}>{t("illustrationAuto")}</span>
          ) : (
            <>
              <CourseIllustration
                id={value}
                wash={washFor(value)}
                size="thumb"
              />
              <span id={valueId}>{tName(value)}</span>
            </>
          )}
          <span className="cc-chooser-chevron" aria-hidden="true" />
        </button>
      </div>
      <p id={helperId} className="cc-chooser-helper">
        {t("illustrationHelper")}
      </p>
      {open && (
        <div
          id={optionsId}
          role="radiogroup"
          aria-labelledby={labelId}
          className="cc-chooser-options"
          onKeyDown={onKeyDown}
        >
          {options.map((option, index) => {
            const checked = option === value;
            return (
              <button
                key={option}
                ref={(node) => {
                  optionsRef.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-describedby={option === "auto" ? helperId : undefined}
                tabIndex={index === activeIndex ? 0 : -1}
                className="cc-chooser-option"
                onFocus={() => setRovingIndex(index)}
                onClick={() => pick(option)}
              >
                {option === "auto" ? (
                  t("illustrationAuto")
                ) : (
                  <>
                    <CourseIllustration
                      id={option}
                      wash={washFor(option)}
                      size="thumb"
                    />
                    {tName(option)}
                  </>
                )}
                {checked && (
                  <span className="cc-chooser-check">
                    <Check />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
