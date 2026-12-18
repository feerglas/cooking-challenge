"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/Button/Button";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { TextField } from "@/components/TextField/TextField";
import { type SwitchSlot, useSwitchState } from "@/i18n/locale-switch";
import "./IngredientPicker.css";

export interface IngredientCatalogueGroup {
  category: string;
  ingredients: string[];
}

export interface IngredientPickerProps {
  className?: string;
  catalogue: readonly IngredientCatalogueGroup[];
  selected: readonly string[];
  limitReached: boolean;
  onAddCustom: (name: string) => void;
  onToggle: (name: string) => void;
}

// The typed name belongs to the creator; only the search is locale-specific.
const customName: SwitchSlot<string> = Symbol("ingredient-name");

function CustomIngredient({
  selected,
  limitReached,
  onAddCustom,
}: Pick<IngredientPickerProps, "selected" | "limitReached" | "onAddCustom">) {
  const ui = useTranslations("ui");
  const field = useId();
  const problem = `${field}-duplicate`;
  const [text, write] = useSwitchState(customName, "");
  const name = text.trim();
  const folded = name.toLowerCase();
  const duplicate =
    name !== "" && selected.some((item) => item.toLowerCase() === folded);
  const disabled = !name || limitReached;

  function add() {
    if (disabled || duplicate) return;
    onAddCustom(name);
    write("");
  }

  return (
    <>
      <label className="cc-picker-label cc-picker-own" htmlFor={field}>
        {ui("addOwnIngredient")}
      </label>
      <div className="cc-picker-custom">
        <TextField
          id={field}
          placeholder={ui("ownIngredientPlaceholder")}
          aria-describedby={duplicate ? problem : undefined}
          aria-invalid={duplicate || undefined}
          value={text}
          onChange={({ currentTarget }) => write(currentTarget.value)}
        />
        <Button
          variant="secondary"
          type="button"
          onClick={add}
          disabled={disabled}
        >
          {ui("add")}
        </Button>
      </div>
      {duplicate && (
        <ErrorMessage id={problem}>{ui("duplicateIngredient")}</ErrorMessage>
      )}
    </>
  );
}

function matchingGroups(
  catalogue: readonly IngredientCatalogueGroup[],
  search: string,
) {
  const term = search.trim().toLowerCase();
  if (!term) return catalogue;

  return catalogue.flatMap(({ category, ingredients }) => {
    const matches = ingredients.filter((label) =>
      label.toLowerCase().includes(term),
    );
    return matches.length ? [{ category, ingredients: matches }] : [];
  });
}

export function IngredientPicker({
  className = "",
  catalogue,
  selected,
  limitReached,
  onToggle,
  onAddCustom,
}: IngredientPickerProps) {
  const ui = useTranslations("ui");
  const field = useId();
  const [query, search] = useState("");
  const results = matchingGroups(catalogue, query);

  function tile(name: string) {
    const pressed = selected.includes(name);
    const blocked = !pressed && limitReached;
    return (
      <button
        key={name}
        className="cc-picker-option"
        type="button"
        aria-disabled={blocked || undefined}
        aria-pressed={pressed}
        onClick={blocked ? undefined : () => onToggle(name)}
      >
        {name}
      </button>
    );
  }

  return (
    <div className={`cc-picker cc-anim-picker-enter ${className}`.trimEnd()}>
      <label className="cc-picker-label" htmlFor={field}>
        {ui("searchIngredients")}
      </label>
      <TextField
        id={field}
        type="search"
        value={query}
        onChange={({ currentTarget }) => search(currentTarget.value)}
      />
      <p className="cc-picker-hint">{ui("pickerHint")}</p>
      {limitReached && (
        <p className="cc-picker-limit">{ui("pickerLimitNote")}</p>
      )}
      <CustomIngredient
        selected={selected}
        limitReached={limitReached}
        onAddCustom={onAddCustom}
      />
      {results.length === 0 ? (
        <p className="cc-picker-empty">{ui("noIngredientMatches")}</p>
      ) : (
        results.map(({ category, ingredients }) => (
          <div className="cc-picker-group" key={category}>
            <strong className="cc-picker-heading">{category}</strong>
            <div className="cc-picker-options">{ingredients.map(tile)}</div>
          </div>
        ))
      )}
    </div>
  );
}
