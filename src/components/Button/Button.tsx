import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";

export type ButtonWidth = "phones" | boolean;
export type ButtonVariant = "secondary" | "primary" | "share" | "danger";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  busy?: boolean;
  variant?: ButtonVariant;
  fullWidth?: ButtonWidth;
}

export function Button(props: ButtonProps) {
  const {
    busy,
    fullWidth,
    variant = "secondary",
    className,
    disabled,
    type = "button",
    ...attributes
  } = props;
  const classes = ["cc-btn", `cc-btn--${variant}`];
  if (fullWidth) {
    classes.push(
      fullWidth === "phones" ? "cc-btn--block-phones" : "cc-btn--block",
    );
  }
  if (className) classes.push(className);

  return (
    <button
      className={classes.join(" ")}
      type={type}
      disabled={busy || disabled}
      aria-busy={busy ? true : undefined}
      {...attributes}
    />
  );
}
