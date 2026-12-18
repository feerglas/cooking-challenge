import { useTranslations } from "next-intl";
import { Check } from "@/components/Check/Check";
import "./IngredientChip.css";

export type IngredientChipMode = "readonly" | "removable" | "toggle";

export interface IngredientChipProps {
  name: string;
  className?: string;
  mode?: IngredientChipMode;
  onRemove?: () => void;
  onToggle?: () => void;
  blocked?: boolean;
  selected?: boolean;
}

export function IngredientChip(props: IngredientChipProps) {
  const ui = useTranslations("ui");
  const { name, mode, selected = false, className = "" } = props;
  const removable = mode === "removable";
  const base = removable ? "cc-chip cc-chip--remove" : "cc-chip";
  const classes = className ? `${base} ${className}` : base;

  if (mode === "readonly") {
    return <span className={classes}>{name}</span>;
  }

  // Keep unavailable toggles in the tab order and allow deselection at capacity.
  const unavailable = !selected && props.blocked;
  const action = removable
    ? {
        "aria-label": ui("removeIngredient", { name }),
        onClick: props.onRemove,
      }
    : {
        "aria-pressed": selected,
        "aria-disabled": unavailable || undefined,
        onClick: unavailable ? undefined : props.onToggle,
      };

  return (
    <button className={classes} type="button" {...action}>
      {selected && !removable && (
        <>
          <Check />{" "}
        </>
      )}
      {name}
      {removable && <span aria-hidden="true"> ×</span>}
    </button>
  );
}
