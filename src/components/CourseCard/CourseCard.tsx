import { useTranslations } from "next-intl";
import { useId } from "react";
import { Button } from "@/components/Button/Button";
import { CourseIllustration } from "@/components/CourseIllustration/CourseIllustration";
import {
  CourseIllustrationChooser,
  type IllustrationChoice,
} from "@/components/CourseIllustrationChooser/CourseIllustrationChooser";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IngredientChip } from "@/components/IngredientChip/IngredientChip";
import {
  type IngredientCatalogueGroup,
  IngredientPicker,
} from "@/components/IngredientPicker/IngredientPicker";
import { TextField } from "@/components/TextField/TextField";
import { CHARACTER_IDS, type CharacterId } from "@/illustrations/roster";
import "./CourseCard.css";

export interface CourseCardProps {
  /** Courses are numbered starting at one. */
  index: number;
  name: string;
  ingredients: readonly string[];
  illustration?: IllustrationChoice;
  readOnly?: boolean;
  compactIllustration?: boolean;
  justAdded?: boolean;

  nameError?: boolean;
  nameErrorMessage?: string;
  ingredientError?: boolean;
  ingredientErrorMessage?: string;
  catalogue?: readonly IngredientCatalogueGroup[];
  pickerOpen?: boolean;
  illustrationRoster?: readonly CharacterId[];

  onRemoveCourse?: () => void;
  onNameChange?: (name: string) => void;
  onPickIllustration?: (choice: IllustrationChoice) => void;
  onTogglePicker?: () => void;
  onToggleIngredient?: (name: string) => void;
  onAddCustomIngredient?: (name: string) => void;
  /** The position disambiguates identical display names after translation. */
  onRemoveIngredient?: (name: string, position: number) => void;
}

const backgrounds = ["a", "b", "c"] as const;

export function CourseCard(props: CourseCardProps) {
  const { ingredients, readOnly, illustration = "auto" } = props;
  const chips = (
    <div className="cc-card-chips flex flex-wrap gap-2">
      {ingredients.map((name, position) => (
        <IngredientChip
          name={name}
          key={readOnly ? position : `${position}:${name}`}
          mode={readOnly ? "readonly" : "removable"}
          onRemove={
            readOnly
              ? undefined
              : () => props.onRemoveIngredient?.(name, position)
          }
        />
      ))}
    </div>
  );

  if (!readOnly) {
    return (
      <CourseEditor {...props}>{ingredients.length > 0 && chips}</CourseEditor>
    );
  }

  return (
    <article className="cc-card cc-card-readonly">
      {illustration !== "auto" && (
        <CourseIllustration
          id={illustration}
          size={props.compactIllustration ? "panel" : "full"}
          wash={backgrounds[(props.index - 1) % backgrounds.length]}
        />
      )}
      <h2 className="cc-card-title">{props.name}</h2>
      {chips}
    </article>
  );
}

function CourseEditor({
  children,
  index,
  name,
  nameError,
  nameErrorMessage,
  ingredients,
  ingredientError,
  ingredientErrorMessage,
  pickerOpen = false,
  catalogue,
  illustration = "auto",
  illustrationRoster = CHARACTER_IDS,
  justAdded,
  ...events
}: React.PropsWithChildren<CourseCardProps>) {
  const ui = useTranslations("ui");
  const input = useId();
  const nameProblem = nameError ? `${input}-error` : undefined;
  const selectionProblem = ingredientError ? `${input}-ingredients` : undefined;
  const count = ingredients.length;

  return (
    <fieldset
      className={justAdded ? "cc-card cc-anim-course-enter" : "cc-card"}
    >
      <legend className="cc-card-legend">
        {ui("courseLegend", { n: index })}
      </legend>
      <div className="cc-card-row flex flex-wrap items-center justify-between gap-2">
        <label className="cc-card-label" htmlFor={input}>
          {ui("courseName")}
        </label>
        <Button onClick={events.onRemoveCourse} variant="danger">
          {ui("removeCourse")}
        </Button>
      </div>
      <TextField
        id={input}
        placeholder={ui("courseNamePlaceholder")}
        value={name}
        onChange={({ currentTarget }) =>
          events.onNameChange?.(currentTarget.value)
        }
        aria-describedby={nameProblem}
        aria-invalid={nameError || undefined}
      />
      {nameProblem && (
        <ErrorMessage id={nameProblem}>
          {nameErrorMessage ?? ui("courseNameError")}
        </ErrorMessage>
      )}
      <p className="cc-card-count">{ui("count", { n: count })}</p>
      {children}
      {selectionProblem && (
        <ErrorMessage id={selectionProblem}>
          {ingredientErrorMessage ?? ui("courseIngredientError")}
        </ErrorMessage>
      )}
      <Button
        className="cc-card-toggle"
        variant="secondary"
        onClick={events.onTogglePicker}
        aria-describedby={selectionProblem}
        aria-expanded={pickerOpen}
      >
        {ui("addIngredients")}{" "}
        <span aria-hidden="true">{pickerOpen ? "−" : "+"}</span>
      </Button>
      {catalogue && pickerOpen && (
        <IngredientPicker
          selected={ingredients}
          limitReached={count >= 5}
          catalogue={catalogue}
          onAddCustom={(item) => events.onAddCustomIngredient?.(item)}
          onToggle={(item) => events.onToggleIngredient?.(item)}
        />
      )}
      <CourseIllustrationChooser
        value={illustration}
        roster={illustrationRoster}
        onPick={(item) => events.onPickIllustration?.(item)}
      />
    </fieldset>
  );
}
