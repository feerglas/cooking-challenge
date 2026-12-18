import { ILLUSTRATION_REGISTRY } from "@/illustrations/registry";
import {
  type CharacterId,
  type SceneWash,
  washFor,
} from "@/illustrations/roster";

export type IllustrationSize = "full" | "panel" | "thumb";

export interface CourseIllustrationProps {
  id: CharacterId;
  className?: string;
  size?: IllustrationSize;
  wash?: SceneWash;
}

export function CourseIllustration({
  id,
  className = "",
  size,
  wash = washFor(id),
}: CourseIllustrationProps) {
  const Drawing = ILLUSTRATION_REGISTRY[id];
  const surface = `cc-wash-${wash} ${className}`.trimEnd();

  // Thumbnails paint their own background. Larger drawings sit in a
  // full-width scene, independent of the width of the drawing.
  if (size === "thumb") {
    return <Drawing className={`cc-art-thumb ${surface}`} />;
  }

  const drawingClass = size === "panel" ? "cc-art-panel" : undefined;
  return (
    <div className={`cc-scene ${surface}`} data-character={id}>
      <Drawing className={drawingClass} />
    </div>
  );
}
