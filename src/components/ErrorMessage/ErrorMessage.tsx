import type { ComponentPropsWithoutRef } from "react";

import "./ErrorMessage.css";

/**
 * The error message of a refused field (TASK-14): the doc-6 skin -
 * error-coloured text, capped to the measure, placed under the control
 * it describes. Presentational; the copy arrives as children from the
 * consuming component, and the tie to its control belongs to the
 * consumer through aria-describedby.
 */
export function ErrorMessage({
  className,
  ...rest
}: ComponentPropsWithoutRef<"p">) {
  const classes = ["cc-error", className].filter(Boolean);

  return <p className={classes.join(" ")} {...rest} />;
}
