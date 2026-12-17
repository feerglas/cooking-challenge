"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { useSwitchState, type SwitchSlot } from "../../i18n/locale-switch";

import { Button } from "../Button/Button";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import { TextField } from "../TextField/TextField";

import "./IngredientPicker.css";

const pendingCustom: SwitchSlot<string> = Symbol("custom");

/** One category of the shipped catalogue, already localized (DRAFT-18). */
export interface IngredientCatalogueGroup {
  /** The localized category name, shown as the group's label. */
  category: string;
  /** The localized ingredient names in this category. */
  ingredients: string[];
}

export interface IngredientPickerProps {
  /** The catalogue, grouped by category; it arrives as a prop, never fetched. */
  catalogue: readonly IngredientCatalogueGroup[];
  /** The ingredient names already selected in this course. */
  selected: readonly string[];
  /** True while the course is at its five-ingredient limit (doc-5). */
  limitReached: boolean;
  /** Toggle a catalogue ingredient in this course. */
  onToggle: (name: string) => void;
  /** Add an ingredient of the creator's own; the name arrives trimmed. */
  onAddCustom: (name: string) => void;
  className?: string;
}

/**
 * The ingredient picker of a course card (TASK-14, reworked by TASK-33):
 * presentational, the catalogue arrives through props. Search filters
 * the groups; the one-line hint explains tapping a toggle tile; the
 * custom row sits directly under the search before the categorised
 * options. At the limit new selections are blocked while deselection
 * keeps working, a repeated custom ingredient is refused in place with
 * the localized message, and nothing is sent until the creator taps Add.
 */
export function IngredientPicker({
  catalogue,
  selected,
  limitReached,
  onToggle,
  onAddCustom,
  className,
}: IngredientPickerProps) {
  const t = useTranslations("ui");

  // A search refers to translated labels; unsent custom text is user input.
  const [search, setSearch] = useState("");
  const [custom, setCustom] = useSwitchState(pendingCustom, "");

  const searchId = useId();
  const customId = useId();
  const duplicateId = useId();

  const needle = search.trim().toLowerCase();
  const groups = needle
    ? catalogue
        .map((group) => ({
          ...group,
          ingredients: group.ingredients.filter((ingredient) =>
            ingredient.toLowerCase().includes(needle),
          ),
        }))
        .filter((group) => group.ingredients.length > 0)
    : catalogue;

  // A typed ingredient is trimmed on add (doc-5), and one that already
  // sits in this course is refused here, in place, whatever spelling it
  // carries: the recipient must never read one ingredient twice in two
  // spellings. At the course limit no new ingredient can be added at
  // all: the custom Add is disabled and submission returns early,
  // while deselection keeps working.
  const trimmedCustom = custom.trim();
  const duplicateCustom =
    trimmedCustom.length > 0 &&
    selected.some((name) => name.toLowerCase() === trimmedCustom.toLowerCase());

  const submitCustom = () => {
    if (limitReached || trimmedCustom.length === 0 || duplicateCustom) {
      return;
    }
    onAddCustom(trimmedCustom);
    setCustom("");
  };

  return (
    <div
      className={["cc-picker cc-anim-picker-enter", className]
        .filter(Boolean)
        .join(" ")}
    >
      <label htmlFor={searchId} className="cc-picker-label">
        {t("searchIngredients")}
      </label>
      <TextField
        type="search"
        id={searchId}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <p className="cc-picker-hint">{t("pickerHint")}</p>
      {limitReached && (
        <p className="cc-picker-limit">{t("pickerLimitNote")}</p>
      )}
      <label htmlFor={customId} className="cc-picker-label cc-picker-own">
        {t("addOwnIngredient")}
      </label>
      {/* A plain row, never a form: the create screen is itself a form
          (doc-5), and a nested one would be dropped from the markup. */}
      <div className="cc-picker-custom">
        <TextField
          id={customId}
          value={custom}
          placeholder={t("ownIngredientPlaceholder")}
          aria-invalid={duplicateCustom || undefined}
          aria-describedby={duplicateCustom ? duplicateId : undefined}
          onChange={(event) => setCustom(event.target.value)}
        />
        <Button
          type="button"
          variant="secondary"
          disabled={limitReached || trimmedCustom.length === 0}
          onClick={submitCustom}
        >
          {t("add")}
        </Button>
      </div>
      {duplicateCustom && (
        <ErrorMessage id={duplicateId}>{t("duplicateIngredient")}</ErrorMessage>
      )}
      {groups.map((group) => (
        <div key={group.category} className="cc-picker-group">
          <strong className="cc-picker-heading">{group.category}</strong>
          <div className="cc-picker-options">
            {group.ingredients.map((ingredient) => {
              const isSelected = selected.includes(ingredient);
              const blocked = limitReached && !isSelected;
              return (
                <button
                  key={ingredient}
                  type="button"
                  className="cc-picker-option"
                  aria-pressed={isSelected}
                  aria-disabled={blocked || undefined}
                  onClick={blocked ? undefined : () => onToggle(ingredient)}
                >
                  {ingredient}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="cc-picker-empty">{t("noIngredientMatches")}</p>
      )}
    </div>
  );
}
