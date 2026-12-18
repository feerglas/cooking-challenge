"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useId, useRef, useState } from "react";
import { Icon } from "@/components/Icon/Icon";
import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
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
  errorId?: string;
  slugByName?: Record<string, string>;
  selected: readonly string[];
  selectedChips?: ReactNode;
  limitReached: boolean;
  onAddCustom: (name: string) => void;
  onToggle: (name: string) => void;
}

const searchSlot: SwitchSlot<string> = Symbol("ingredient-name");
const quick = [
  "tomato",
  "bread",
  "lemon",
  "basil",
  "egg",
  "strawberry",
  "broccoli",
  "banana",
];

export function IngredientPicker({
  className = "",
  catalogue,
  selected,
  selectedChips,
  slugByName = {},
  errorId,
  limitReached,
  onToggle,
  onAddCustom,
}: IngredientPickerProps) {
  const ui = useTranslations("ui");
  const duplicateId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, search] = useSwitchState(searchSlot, "");
  const [group, setGroup] = useState(0);
  const all = catalogue.flatMap(({ ingredients }) => ingredients);
  const names = new Map(all.map((name) => [slugByName[name], name]));
  const favourites = quick.flatMap((slug) => names.get(slug) ?? []);
  const groups = [
    {
      category: ui("quickAdd"),
      ingredients: favourites.length ? favourites : all.slice(0, 8),
    },
    ...catalogue,
  ];
  const query = text.trim().toLowerCase();
  const exact = all.find((name) => name.toLowerCase() === query);
  const duplicate =
    !!query && selected.some((name) => name.toLowerCase() === query);
  const results = query
    ? all.filter((name) => name.toLowerCase().includes(query))
    : groups[group].ingredients;

  function finishSearch() {
    // The Add button or filtered result may disappear when the query clears.
    if (query) input.current?.focus();
    search("");
  }
  function choose(name: string) {
    onToggle(name);
    finishSearch();
  }
  function add() {
    if (!query || duplicate) return;
    if (exact) onToggle(exact);
    else onAddCustom(text.trim());
    finishSearch();
  }
  function move(delta: number) {
    setGroup((group + delta + groups.length) % groups.length);
  }
  return (
    <div className={`cc-picker ${className}`.trimEnd()}>
      <div className="cc-search">
        <Icon name="search" />
        <TextField
          ref={input}
          type="search"
          value={text}
          placeholder={ui("findOrAdd")}
          aria-label={ui("searchIngredients")}
          aria-invalid={duplicate || !!errorId || undefined}
          aria-describedby={duplicate ? duplicateId : errorId}
          onChange={(event) => search(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            add();
          }}
        />
        {query && (
          <button type="button" disabled={duplicate} onClick={add}>
            {ui("add")}
          </button>
        )}
      </div>
      {duplicate && (
        <ErrorMessage id={duplicateId}>
          {ui("duplicateIngredient")}
        </ErrorMessage>
      )}
      {selectedChips}
      {!query && (
        <div className="cc-category">
          <select
            aria-label={ui("category")}
            value={group}
            onChange={(e) => setGroup(Number(e.target.value))}
          >
            {groups.map(({ category }, i) => (
              <option value={i} key={i}>
                {category}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label={ui("prevCategory")}
            onClick={() => move(-1)}
          >
            <Icon name="prev" />
          </button>
          <button
            type="button"
            aria-label={ui("nextCategory")}
            onClick={() => move(1)}
          >
            <Icon name="next" />
          </button>
        </div>
      )}
      {!results.length && (
        <p className="cc-picker-empty">{ui("noIngredientMatches")}</p>
      )}
      <div className="cc-picker-options">
        {results.map((name) => {
          const pressed = selected.includes(name);
          return (
            <button
              className="cc-picker-option"
              key={name}
              type="button"
              aria-pressed={pressed}
              title={!pressed && limitReached ? ui("swapHint") : undefined}
              onClick={() => choose(name)}
            >
              <IngredientArt name={name} slug={slugByName[name]} />
              <span className="cc-status">
                <Icon name={pressed ? "tick" : "add"} size={13} />
              </span>
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
