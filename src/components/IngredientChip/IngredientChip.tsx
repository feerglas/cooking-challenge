import { useTranslations } from "next-intl";
import { Check } from "@/components/Check/Check";
import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
import "./IngredientChip.css";

export type IngredientChipMode = "readonly" | "removable" | "toggle";

export interface IngredientChipProps {
  name: string;
  slug?: string;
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
  const art = <IngredientArt slug={props.slug} name={name} />;

  if (mode === "readonly") {
    return (
      <span className={classes}>
        {art}
        {name}
      </span>
    );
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
      {art}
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
