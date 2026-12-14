import { type ComponentPropsWithoutRef } from "react";

import "./Button.css";

/** The four button families of doc-6. */
export type ButtonVariant = "primary" | "secondary" | "danger" | "share";

/**
 * Full-width behaviour: `true` at every viewport, `"phones"` below the
 * tablet width only, where doc-5 turns the create-screen buttons inline
 * again; omit for an inline button.
 */
export type ButtonWidth = boolean | "phones";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  /** doc-6 button family; the secondary outline is the neutral default. */
  variant?: ButtonVariant;
  /** See {@link ButtonWidth}. */
  fullWidth?: ButtonWidth;
  /**
   * In flight: the disabled treatment plus aria-busy, while the caller
   * swaps the label (doc-5: Creating...). Everything typed stays.
   */
  busy?: boolean;
}

/**
 * The button of cooking-challenge (TASK-13): presentational, its label
 * arrives as children from the consuming page, and it fetches nothing.
 */
export function Button({
  variant = "secondary",
  fullWidth,
  busy = false,
  disabled,
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  const widthClass =
    fullWidth === true
      ? "cc-btn--block"
      : fullWidth === "phones"
        ? "cc-btn--block-phones"
        : null;

  const classes = [
    "cc-btn",
    `cc-btn--${variant}`,
    widthClass,
    className,
  ].filter(Boolean);

  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={classes.join(" ")}
      {...rest}
    />
  );
}
