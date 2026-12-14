import { type ComponentPropsWithoutRef } from "react";

import "./TextField.css";

/**
 * The application's text input (TASK-14): the doc-6 skin - a ui edge,
 * 8 px corners, body type, muted placeholder and the error edge under
 * aria-invalid. Presentational; the value and every other attribute
 * arrive through props, and the label that names it belongs to the
 * consuming component.
 */
export function TextField({
  type = "text",
  className,
  ...rest
}: ComponentPropsWithoutRef<"input">) {
  const classes = ["cc-input", className].filter(Boolean);

  return <input type={type} className={classes.join(" ")} {...rest} />;
}
