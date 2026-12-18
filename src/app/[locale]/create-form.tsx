"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/Button/Button";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import type { IngredientCatalogueGroup } from "@/components/IngredientPicker/IngredientPicker";
import { useSwitchState, type SwitchSlot } from "@/i18n/locale-switch";
import type { Locale } from "@/i18n/routing";
import type { CharacterId } from "@/illustrations/roster";
import {
  appendCourse,
  courseLimit,
  ingredientLabels,
  removeCourse,
  startDraft,
  submission,
  type DraftCourse,
  type InitialCourse,
} from "./course-draft";
import { useCreation } from "./use-creation";

export type { InitialCourse };

export interface CreateFormProps {
  locale: Locale;
  initialCourses?: readonly InitialCourse[];
  catalogue: IngredientCatalogueGroup[];
  roster: readonly CharacterId[];
  slugByName: Record<string, string>;
}

// Keep edits and the open picker together; validation belongs to one language.
const editor: SwitchSlot<ReturnType<typeof startDraft>> = Symbol("creator");

export function CreateForm({
  locale,
  initialCourses,
  catalogue,
  roster,
  slugByName,
}: CreateFormProps) {
  const ui = useTranslations("ui");
  const [draft, change] = useSwitchState(editor, startDraft(initialCourses));
  const { courses, picker } = draft;
  const { form, submit, problems, clear, pending, message } =
    useCreation(courses);
  const { label, toggle, addCustom } = ingredientLabels(slugByName);
  const full = courses.length >= courseLimit;

  function renderCourse(course: DraftCourse, position: number) {
    const { id, name, ingredients, illustration, justAdded } = course;
    const { nameError, ingredientError } = problems[id] ?? {};

    function edit(fields: Partial<InitialCourse>) {
      if (fields.name !== undefined) clear(id, "nameError");
      if (fields.ingredients) clear(id, "ingredientError");
      change((current) => ({
        ...current,
        courses: current.courses.map((row) =>
          row.id === id ? { ...row, ...fields } : row,
        ),
      }));
    }

    function togglePicker() {
      change((current) => ({
        ...current,
        picker: current.picker === id ? null : id,
      }));
    }

    return (
      <div className="cc-create-course" data-course-index={position} key={id}>
        <CourseCard
          index={position + 1}
          justAdded={justAdded}
          name={name}
          nameError={Boolean(nameError)}
          nameErrorMessage={nameError}
          onNameChange={(value) => edit({ name: value })}
          illustration={illustration}
          illustrationRoster={roster}
          onPickIllustration={(choice) => edit({ illustration: choice })}
          catalogue={catalogue}
          ingredients={ingredients.map(label)}
          ingredientError={Boolean(ingredientError)}
          ingredientErrorMessage={ingredientError}
          pickerOpen={picker === id}
          onTogglePicker={togglePicker}
          onToggleIngredient={(item) =>
            edit({ ingredients: toggle(ingredients, item) })
          }
          onAddCustomIngredient={(text) => {
            const next = addCustom(ingredients, text);
            if (next !== ingredients) edit({ ingredients: next });
          }}
          onRemoveIngredient={(_, index) =>
            edit({ ingredients: ingredients.filter((_, i) => i !== index) })
          }
          onRemoveCourse={() => change((current) => removeCourse(current, id))}
        />
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} ref={form}>
      <input name="locale" type="hidden" value={locale} />
      <input
        name="payload"
        type="hidden"
        value={JSON.stringify(submission(courses))}
      />
      {courses.length ? (
        <div className="cc-create-grid">{courses.map(renderCourse)}</div>
      ) : (
        <p className="cc-create-empty">{ui("noCourses")}</p>
      )}
      <Button
        variant="secondary"
        disabled={full}
        onClick={() => change(appendCourse)}
        fullWidth="phones"
      >
        {ui("addCourse")}
      </Button>
      {full && <p className="cc-create-limit">{ui("courseLimitNote")}</p>}
      <p className="cc-create-note">
        {ui("freezeNote")} {ui("sharingNotice")}
      </p>
      {message && (
        <ErrorMessage className="cc-create-form-error" role="alert">
          {message}
        </ErrorMessage>
      )}
      <Button type="submit" variant="primary" busy={pending} fullWidth="phones">
        {ui(pending ? "creating" : "create")}
      </Button>
    </form>
  );
}
