"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Icon } from "@/components/Icon/Icon";
import { IngredientChip } from "@/components/IngredientChip/IngredientChip";
import {
  IngredientPicker,
  type IngredientCatalogueGroup,
} from "@/components/IngredientPicker/IngredientPicker";
import { TextField } from "@/components/TextField/TextField";
import "./CourseCard.css";

export type CourseCardProps = {
  index: number;
  name: string;
  nameError?: string;
  ingredientError?: string;
  ingredients: readonly { name: string; slug?: string }[];
  catalogue: readonly IngredientCatalogueGroup[];
  slugByName: Record<string, string>;
  onNameChange: (value: string) => void;
  onRemoveCourse: () => void;
  onRemoveIngredient: (position: number) => void;
  onToggleIngredient: (name: string) => void;
  onAddCustomIngredient: (name: string) => void;
};

export function CourseCard(props: CourseCardProps) {
  const { ingredients, index, nameError, ingredientError } = props;
  const ui = useTranslations("ui");
  const id = useId();
  const nameProblem = nameError ? `${id}-name` : undefined;
  const ingredientProblem = ingredientError ? `${id}-ingredients` : undefined;
  const full = ingredients.length === 5;

  return (
    <fieldset className="cc-card" data-course-index={index - 1}>
      <legend className="sr-only">{ui("courseLegend", { n: index })}</legend>
      <div className="cc-course-name">
        <label htmlFor={id}>
          <Icon name="pencil" size={17} />
          <span className="sr-only">{ui("courseName")}</span>
          <TextField
            id={id}
            placeholder={ui("courseNamePlaceholder")}
            value={props.name}
            onChange={(event) => props.onNameChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              event.currentTarget
                .closest("fieldset")
                ?.querySelector<HTMLInputElement>('input[type="search"]')
                ?.focus();
            }}
            aria-describedby={nameProblem}
            aria-invalid={!!nameError || undefined}
          />
        </label>
        <button
          type="button"
          aria-label={ui("removeCourse")}
          onClick={props.onRemoveCourse}
        >
          <Icon name="trash" size={18} />
        </button>
      </div>
      {nameError && <ErrorMessage id={nameProblem}>{nameError}</ErrorMessage>}
      <div className="cc-course-tally">
        <strong>
          {ui(
            full
              ? "swapHint"
              : ingredients.length
                ? "ingredients"
                : "chooseIngredients",
          )}
        </strong>
        <span aria-live="polite">{ui("count", { n: ingredients.length })}</span>
      </div>
      {ingredientError && (
        <ErrorMessage id={ingredientProblem}>{ingredientError}</ErrorMessage>
      )}
      <IngredientPicker
        catalogue={props.catalogue}
        slugByName={props.slugByName}
        selected={ingredients.map(({ name }) => name)}
        selectedChips={
          ingredients.length > 0 && (
            <div className="cc-card-chips">
              {ingredients.map(({ name, slug }, i) => (
                <IngredientChip
                  name={name}
                  slug={slug}
                  key={`${i}:${name}`}
                  mode="removable"
                  onRemove={() => props.onRemoveIngredient(i)}
                />
              ))}
            </div>
          )
        }
        errorId={ingredientProblem}
        limitReached={full}
        onAddCustom={props.onAddCustomIngredient}
        onToggle={props.onToggleIngredient}
      />
    </fieldset>
  );
}
