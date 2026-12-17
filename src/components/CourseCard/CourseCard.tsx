import { useId } from "react";
import { useTranslations } from "next-intl";

import { Button } from "../Button/Button";
import { CourseIllustration } from "../CourseIllustration/CourseIllustration";
import { IngredientChip } from "../IngredientChip/IngredientChip";
import {
  IngredientPicker,
  type IngredientCatalogueGroup,
} from "../IngredientPicker/IngredientPicker";
import {
  CourseIllustrationChooser,
  type IllustrationChoice,
} from "../CourseIllustrationChooser/CourseIllustrationChooser";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import { TextField } from "../TextField/TextField";
import { CHARACTER_IDS, type CharacterId } from "../../illustrations/roster";

import "./CourseCard.css";

export interface CourseCardProps {
  /** The 1-based position of the course in the challenge. */
  index: number;
  /** The course's name, exactly as the creator typed it. */
  name: string;
  /** The course's ingredients, in the order they were chosen. */
  ingredients: readonly string[];

  // The editable card's controls; the read-only card takes none of them.

  /** True on the challenge view: the course as the recipient reads it. */
  readOnly?: boolean;
  /** Editable: the picker's catalogue, grouped by category, via props. */
  catalogue?: readonly IngredientCatalogueGroup[];
  /** Editable: whether the picker is expanded; a prop, not card state. */
  pickerOpen?: boolean;
  /** Editable: the creator changed the course's name. */
  onNameChange?: (name: string) => void;
  /** Editable: remove this course from the challenge. */
  onRemoveCourse?: () => void;
  /** Editable: expand or collapse the ingredient picker. */
  onTogglePicker?: () => void;
  /** A translated catalogue label may now coincide with a custom name. */
  onRemoveIngredient?: (name: string, position: number) => void;
  /** Editable: toggle a catalogue ingredient in this course. */
  onToggleIngredient?: (name: string) => void;
  /** Editable: add an ingredient of the creator's own. */
  onAddCustomIngredient?: (name: string) => void;
  /** Editable choice or the concrete character stored for a read-only course. */
  illustration?: IllustrationChoice;
  /** The just-created view makes room for the share panel. */
  compactIllustration?: boolean;
  /** Editable: the roster the chooser offers, from the single source. */
  illustrationRoster?: readonly CharacterId[];
  /** Editable: the creator picked an illustration or returned to Auto. */
  onPickIllustration?: (choice: IllustrationChoice) => void;
  /** Editable: submit refused the course name (doc-5 field errors). */
  nameError?: boolean;
  /** Editable: the localized refusal message for the name, when supplied. */
  nameErrorMessage?: string;
  /** Editable: submit refused the course's ingredients (doc-5 field errors). */
  ingredientError?: boolean;
  /** Editable: the localized refusal message for the ingredients. */
  ingredientErrorMessage?: string;
  /** Editable: the card was appended after the first render (doc-6). */
  justAdded?: boolean;
}

/**
 * One course of the challenge (TASK-14): presentational, everything
 * arrives through props. The editable card is a fieldset with the
 * visually hidden Course {n} legend, so the repeated labels stay
 * unambiguous; the read-only card is what the recipient reads on the
 * challenge view.
 */
export function CourseCard({
  index,
  name,
  ingredients,
  readOnly = false,
  catalogue,
  pickerOpen = false,
  onNameChange,
  onRemoveCourse,
  onTogglePicker,
  onRemoveIngredient,
  onToggleIngredient,
  onAddCustomIngredient,
  illustration = "auto",
  compactIllustration = false,
  illustrationRoster = CHARACTER_IDS,
  onPickIllustration,
  nameError = false,
  nameErrorMessage,
  ingredientError = false,
  ingredientErrorMessage,
  justAdded = false,
}: CourseCardProps) {
  const t = useTranslations("ui");

  const nameId = useId();
  const nameErrorId = useId();
  const ingredientErrorId = useId();
  const limitReached = ingredients.length >= 5;
  const nameErrorText = nameErrorMessage ?? t("courseNameError");
  const ingredientErrorText =
    ingredientErrorMessage ?? t("courseIngredientError");

  // Always display the stored character, never resolve Auto on a read.
  if (readOnly) {
    return (
      <article className="cc-card cc-card-readonly">
        {illustration !== "auto" && (
          <CourseIllustration
            id={illustration}
            wash={(["a", "b", "c"] as const)[(index - 1) % 3]}
            size={compactIllustration ? "panel" : "full"}
          />
        )}
        <h2 className="cc-card-title">{name}</h2>
        <div className="cc-card-chips flex flex-wrap gap-2">
          {ingredients.map((ingredient, position) => (
            <IngredientChip key={position} name={ingredient} mode="readonly" />
          ))}
        </div>
      </article>
    );
  }

  return (
    <fieldset
      className={["cc-card", justAdded && "cc-anim-course-enter"]
        .filter(Boolean)
        .join(" ")}
    >
      <legend className="cc-card-legend">
        {t("courseLegend", { n: index })}
      </legend>
      <div className="cc-card-row flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={nameId} className="cc-card-label">
          {t("courseName")}
        </label>
        <Button variant="danger" onClick={onRemoveCourse}>
          {t("removeCourse")}
        </Button>
      </div>
      <TextField
        id={nameId}
        value={name}
        placeholder={t("courseNamePlaceholder")}
        aria-invalid={nameError || undefined}
        aria-describedby={nameError ? nameErrorId : undefined}
        onChange={(event) => onNameChange?.(event.target.value)}
      />
      {nameError && (
        <ErrorMessage id={nameErrorId}>{nameErrorText}</ErrorMessage>
      )}
      <p className="cc-card-count">{t("count", { n: ingredients.length })}</p>
      {ingredients.length > 0 && (
        <div className="cc-card-chips flex flex-wrap gap-2">
          {ingredients.map((ingredient, position) => (
            <IngredientChip
              key={`${position}:${ingredient}`}
              name={ingredient}
              mode="removable"
              onRemove={() => onRemoveIngredient?.(ingredient, position)}
            />
          ))}
        </div>
      )}
      {ingredientError && (
        <ErrorMessage id={ingredientErrorId}>
          {ingredientErrorText}
        </ErrorMessage>
      )}
      <Button
        variant="secondary"
        className="cc-card-toggle"
        aria-expanded={pickerOpen}
        aria-describedby={ingredientError ? ingredientErrorId : undefined}
        onClick={onTogglePicker}
      >
        {t("addIngredients")}{" "}
        <span aria-hidden="true">{pickerOpen ? "−" : "+"}</span>
      </Button>
      {pickerOpen && catalogue && (
        <IngredientPicker
          catalogue={catalogue}
          selected={ingredients}
          limitReached={limitReached}
          onToggle={(name) => onToggleIngredient?.(name)}
          onAddCustom={(name) => onAddCustomIngredient?.(name)}
        />
      )}
      <CourseIllustrationChooser
        roster={illustrationRoster}
        value={illustration}
        onPick={(choice) => onPickIllustration?.(choice)}
      />
    </fieldset>
  );
}
