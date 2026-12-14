import { useTranslations } from "next-intl";

import { Check } from "../Check/Check";

import "./IngredientChip.css";

/**
 * Where the chip appears (doc-5): a toggle chip in the picker, a
 * removable chip among a course's selected ingredients, or a plain
 * read-only chip on the challenge view.
 */
export type IngredientChipMode = "toggle" | "removable" | "readonly";

export interface IngredientChipProps {
  /** The ingredient's name, exactly as stored or as the creator typed it. */
  name: string;
  /** See {@link IngredientChipMode}; the picker toggle is the default. */
  mode?: IngredientChipMode;
  /** Toggle: whether the ingredient is selected in this course. */
  selected?: boolean;
  /**
   * Toggle: the course is at its five-ingredient limit, so this chip
   * cannot be selected. Deselecting still works (doc-5): a selected
   * chip ignores the limit and stays toggleable.
   */
  blocked?: boolean;
  /** Toggle: called when the chip is pressed and not blocked. */
  onToggle?: () => void;
  /** Removable: called when the chip is activated. */
  onRemove?: () => void;
  className?: string;
}

/**
 * One ingredient, in each of its doc-5 states (TASK-13): presentational,
 * the name arrives through props, and the removal label is the one
 * localized sentence around it.
 */
export function IngredientChip({
  name,
  mode = "toggle",
  selected = false,
  blocked = false,
  onToggle,
  onRemove,
  className,
}: IngredientChipProps) {
  // Remove {name}: interface copy, so it comes from the catalogue in
  // the active locale (doc-5); the ingredient name inside it is data.
  const t = useTranslations("ui");

  const classes = [
    "cc-chip",
    mode === "removable" ? "cc-chip--remove" : null,
    className,
  ].filter(Boolean);

  if (mode === "readonly") {
    return <span className={classes.join(" ")}>{name}</span>;
  }

  if (mode === "removable") {
    return (
      <button
        type="button"
        className={classes.join(" ")}
        onClick={onRemove}
        aria-label={t("removeIngredient", { name })}
      >
        {name}
        <span aria-hidden="true"> ×</span>
      </button>
    );
  }

  // The limit blocks selecting this chip only; a selected chip stays
  // interactive so the creator can still deselect it (doc-5).
  const selectionBlocked = blocked && !selected;

  return (
    <button
      type="button"
      className={classes.join(" ")}
      aria-pressed={selected}
      aria-disabled={selectionBlocked || undefined}
      onClick={selectionBlocked ? undefined : onToggle}
    >
      {selected && (
        <>
          <Check />{" "}
        </>
      )}
      {name}
    </button>
  );
}
