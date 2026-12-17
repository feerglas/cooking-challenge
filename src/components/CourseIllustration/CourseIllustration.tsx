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

export interface CourseIllustrationProps {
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
  className?: string;
}

/**
 * One character rendered wherever the accepted design draws it
 * (TASK-16): decorative, presentational, the component from the
 * central registry. The artwork itself lives one file per character in
 * src/illustrations/ (decision-3). The scene wash paints the block
 * around the character - except on the chooser's thumbnail, where the
 * accepted mockup paints the compact svg itself.
 */
export function CourseIllustration({
  id,
  wash,
  size = "full",
  className,
}: CourseIllustrationProps) {
  const Art = ILLUSTRATION_REGISTRY[id];
  const sceneWash = wash ?? washFor(id);

  if (size === "thumb") {
    return (
      <Art
        className={["cc-art-thumb", `cc-wash-${sceneWash}`, className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }

  return (
    <div
      data-character={id}
      className={["cc-scene", `cc-wash-${sceneWash}`, className]
        .filter(Boolean)
        .join(" ")}
    >
      <Art className={size === "panel" ? "cc-art-panel" : undefined} />
    </div>
  );
}
