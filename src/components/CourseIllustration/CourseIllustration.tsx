import type { ComponentPropsWithoutRef } from "react";

import { ILLUSTRATION_REGISTRY } from "../../illustrations/registry";
import {
  washFor,
  type CharacterId,
  type SceneWash,
} from "../../illustrations/roster";

/**
 * The sizes the accepted design draws a character at (doc-6): the
 * 64 px chooser thumbnail, the 112 px sketch beside the just-created
 * panel, and the 144 px recipient sketch.
 */
export type IllustrationSize = "thumb" | "panel" | "full";

export interface CourseIllustrationProps extends Omit<
  ComponentPropsWithoutRef<"svg">,
  "children"
> {
  /** The stored or chosen roster id; it arrives as a prop, never fetched. */
  id: CharacterId;
  /**
   * The scene wash. The accepted design ties washes to position, not
   * to the character: the chooser and the sheet use the roster's own
   * sequence, the challenge view cycles by course position - so the
   * consumer assigns it.
   */
  wash?: SceneWash;
  /** See {@link IllustrationSize}; the recipient's full sketch is the default. */
  size?: IllustrationSize;
}

/**
 * One character rendered wherever the accepted design draws it
 * (TASK-16): decorative, presentational, the component from the
 * central registry. The artwork itself lives one file per character in
 * src/illustrations/ (decision-3).
 */
export function CourseIllustration({
  id,
  wash,
  size = "full",
  className,
  ...rest
}: CourseIllustrationProps) {
  const Art = ILLUSTRATION_REGISTRY[id];

  const classes = [
    size === "full" ? null : `cc-art-${size}`,
    wash ? `cc-wash-${wash}` : `cc-wash-${washFor(id)}`,
    className,
  ].filter(Boolean);

  return <Art className={classes.join(" ")} {...rest} />;
}
