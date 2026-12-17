"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/Button/Button";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import type { IllustrationChoice } from "@/components/CourseIllustrationChooser/CourseIllustrationChooser";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import type { IngredientCatalogueGroup } from "@/components/IngredientPicker/IngredientPicker";
import type { CharacterId } from "@/illustrations/roster";
import { useSwitchState, type SwitchSlot } from "@/i18n/locale-switch";
import type { Locale } from "@/i18n/routing";

import { createChallengeAction } from "@/challenges/actions";
import type {
  CourseErrorMessages,
  CreateChallengeState,
} from "@/challenges/create";

type SelectedIngredient =
  | {
      key: string;
      kind: "catalogue";
      slug: string;
      name: string;
    }
  | {
      key: string;
      kind: "custom";
      name: string;
    };

type CourseState = {
  id: number;
  name: string;
  ingredients: SelectedIngredient[];
  illustration: IllustrationChoice;
  justAdded?: boolean;
};

export interface InitialCourse {
  name: string;
  illustration: IllustrationChoice;
  ingredients: ReadonlyArray<
    | { kind: "catalogue"; slug: string; name: string }
    | { kind: "custom"; name: string }
  >;
}

export interface CreateFormProps {
  locale: Locale;
  /** Localized groups ready for IngredientPicker. */
  catalogue: IngredientCatalogueGroup[];
  /** Localized ingredient name to stable catalogue slug. */
  slugByName: Record<string, string>;
  /** The shipped roster, handed to each card's chooser. */
  roster: readonly CharacterId[];
  /**
   * Courses loaded from `?from=<token>`. Absent or empty starts the
   * ordinary blank card. A language switch keeps edits in memory; a
   * reload mounts again from this value, so unsaved edits drop.
   */
  initialCourses?: readonly InitialCourse[];
}

const initialState: CreateChallengeState = { status: "idle" };
const courseDraft: SwitchSlot<CourseState[]> = Symbol("courses");
const pickerDraft: SwitchSlot<number | null> = Symbol("picker");

const freshCourse = (id: number, justAdded = false): CourseState => ({
  id,
  name: "",
  ingredients: [],
  illustration: "auto",
  ...(justAdded ? { justAdded: true } : {}),
});

const coursesFromInitial = (initial: readonly InitialCourse[]): CourseState[] =>
  initial.map((course, index) => ({
    id: index + 1,
    name: course.name,
    illustration: course.illustration,
    ingredients: course.ingredients.map((ingredient) =>
      ingredient.kind === "catalogue"
        ? {
            key: `catalogue:${ingredient.slug}`,
            kind: "catalogue" as const,
            slug: ingredient.slug,
            name: ingredient.name,
          }
        : {
            key: `custom:${ingredient.name.toLowerCase()}`,
            kind: "custom" as const,
            name: ingredient.name,
          },
    ),
  }));

/**
 * The create route's client form (TASK-25): it owns the courses the
 * creator is building, composes the Storybook components, and submits
 * one hidden payload to the server action. All product validation
 * lives in the action; field errors come back localized and focus moves
 * to the first invalid field. Everything typed stays on screen while
 * the write is in flight.
 */
export function CreateForm({
  locale,
  catalogue,
  slugByName,
  roster,
  initialCourses,
}: CreateFormProps) {
  const t = useTranslations("ui");
  const [courses, setCourses] = useSwitchState(
    courseDraft,
    initialCourses && initialCourses.length > 0
      ? coursesFromInitial(initialCourses)
      : [freshCourse(1)],
  );
  const [openPickerId, setOpenPickerId] = useSwitchState(pickerDraft, null);
  const names = new Map(
    Object.entries(slugByName).map(([name, slug]) => [slug, name]),
  );
  const label = (ingredient: SelectedIngredient) =>
    ingredient.kind === "catalogue"
      ? (names.get(ingredient.slug) ?? ingredient.name)
      : ingredient.name;
  const [courseErrors, setCourseErrors] = useState<CourseErrorMessages[]>([]);
  const [actionState, setActionState] =
    useState<CreateChallengeState>(initialState);
  const [pending, startTransition] = useTransition();
  const [focusRequest, setFocusRequest] = useState<{
    index: number;
    field: "name" | "ingredients";
    nonce: number;
  } | null>(null);
  const focusNonceRef = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  // Focus moves only after React commits the localized error messages
  // and their aria-describedby/aria-invalid wiring (TASK-25 UX review).
  useEffect(() => {
    if (!focusRequest) {
      return;
    }
    const card = formRef.current?.querySelector<HTMLElement>(
      `[data-course-index="${focusRequest.index}"]`,
    );
    const target =
      focusRequest.field === "name"
        ? card?.querySelector<HTMLElement>("input")
        : card?.querySelector<HTMLElement>("button.cc-card-toggle");
    target?.focus();
  }, [focusRequest]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createChallengeAction(initialState, formData);
      setActionState(result);
      if (result.status === "error") {
        setCourseErrors(result.courseErrors ?? []);
        const firstInvalid = (result.courseErrors ?? []).findIndex(
          (errors) => errors.nameError || errors.ingredientError,
        );
        if (firstInvalid >= 0) {
          setFocusRequest({
            index: firstInvalid,
            field: result.courseErrors?.[firstInvalid]?.nameError
              ? "name"
              : "ingredients",
            nonce: (focusNonceRef.current += 1),
          });
        }
      }
    });
  };

  const updateCourse = (
    id: number,
    update: (course: CourseState) => CourseState,
  ) => {
    setCourses((current) =>
      current.map((course) => (course.id === id ? update(course) : course)),
    );
  };

  const clearCourseError = (
    index: number,
    field: "nameError" | "ingredientError",
  ) => {
    setCourseErrors((current) => {
      if (!current[index]?.[field]) {
        return current;
      }
      const next = [...current];
      next[index] = { ...next[index], [field]: undefined };
      return next;
    });
  };

  const addCourse = () => {
    if (courses.length >= 10) {
      return;
    }
    setCourses((current) => [
      ...current,
      freshCourse((current.at(-1)?.id ?? 0) + 1, true),
    ]);
    setCourseErrors((current) => {
      const next = Array.from(
        { length: courses.length + 1 },
        (_, index) => current[index] ?? {},
      );
      next[courses.length] = {};
      return next;
    });
  };

  const removeCourse = (index: number) => {
    const removed = courses[index];
    if (removed && openPickerId === removed.id) {
      setOpenPickerId(null);
    }
    setCourses((current) => current.filter((_, i) => i !== index));
    setCourseErrors((current) => current.filter((_, i) => i !== index));
  };

  const toggleIngredient = (index: number, name: string) => {
    const course = courses[index];
    if (!course) {
      return;
    }
    clearCourseError(index, "ingredientError");
    const existing =
      course.ingredients.find(
        (ingredient) =>
          ingredient.kind === "catalogue" &&
          ingredient.slug === slugByName[name],
      ) ?? course.ingredients.find((ingredient) => label(ingredient) === name);
    if (existing) {
      updateCourse(course.id, (current) => ({
        ...current,
        ingredients: current.ingredients.filter(
          (ingredient) => ingredient.key !== existing.key,
        ),
      }));
      return;
    }
    if (course.ingredients.length >= 5) {
      return;
    }
    const slug = slugByName[name];
    if (!slug) {
      return;
    }
    updateCourse(course.id, (current) => ({
      ...current,
      ingredients: [
        ...current.ingredients,
        {
          key: `catalogue:${slug}`,
          kind: "catalogue",
          slug,
          name,
        },
      ],
    }));
  };

  const addCustomIngredient = (index: number, name: string) => {
    const course = courses[index];
    if (!course) {
      return;
    }
    const trimmed = name.trim();
    if (
      trimmed === "" ||
      course.ingredients.length >= 5 ||
      course.ingredients.some(
        (ingredient) =>
          label(ingredient).toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      return;
    }
    clearCourseError(index, "ingredientError");
    updateCourse(course.id, (current) => ({
      ...current,
      ingredients: [
        ...current.ingredients,
        {
          key: `custom:${trimmed.toLowerCase()}`,
          kind: "custom",
          name: trimmed,
        },
      ],
    }));
  };

  const removeIngredient = (index: number, key: string) => {
    const course = courses[index];
    if (!course) {
      return;
    }
    clearCourseError(index, "ingredientError");
    updateCourse(course.id, (current) => ({
      ...current,
      ingredients: current.ingredients.filter(
        (ingredient) => ingredient.key !== key,
      ),
    }));
  };

  const payload = JSON.stringify({
    courses: courses.map((course) => ({
      name: course.name,
      illustration: course.illustration,
      ingredients: course.ingredients.map((ingredient) =>
        ingredient.kind === "catalogue"
          ? { kind: "catalogue", slug: ingredient.slug }
          : { kind: "custom", name: ingredient.name },
      ),
    })),
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="payload" value={payload} />
      {courses.length === 0 ? (
        <p className="cc-create-empty">{t("noCourses")}</p>
      ) : (
        <div className="cc-create-grid">
          {courses.map((course, index) => {
            const errors = courseErrors[index];
            return (
              <div
                key={course.id}
                className="cc-create-course"
                data-course-index={index}
              >
                <CourseCard
                  index={index + 1}
                  name={course.name}
                  ingredients={course.ingredients.map(label)}
                  catalogue={catalogue}
                  pickerOpen={openPickerId === course.id}
                  illustration={course.illustration}
                  illustrationRoster={roster}
                  onPickIllustration={(choice) =>
                    updateCourse(course.id, (current) => ({
                      ...current,
                      illustration: choice,
                    }))
                  }
                  onNameChange={(name) => {
                    clearCourseError(index, "nameError");
                    updateCourse(course.id, (current) => ({
                      ...current,
                      name,
                    }));
                  }}
                  onRemoveCourse={() => removeCourse(index)}
                  onTogglePicker={() =>
                    setOpenPickerId((current) =>
                      current === course.id ? null : course.id,
                    )
                  }
                  onToggleIngredient={(name) => toggleIngredient(index, name)}
                  onAddCustomIngredient={(name) =>
                    addCustomIngredient(index, name)
                  }
                  onRemoveIngredient={(_, position) =>
                    removeIngredient(index, course.ingredients[position].key)
                  }
                  nameError={Boolean(errors?.nameError)}
                  nameErrorMessage={errors?.nameError}
                  ingredientError={Boolean(errors?.ingredientError)}
                  ingredientErrorMessage={errors?.ingredientError}
                  justAdded={course.justAdded}
                />
              </div>
            );
          })}
        </div>
      )}

      <Button
        variant="secondary"
        fullWidth="phones"
        disabled={courses.length >= 10}
        onClick={addCourse}
      >
        {t("addCourse")}
      </Button>
      {courses.length >= 10 && (
        <p className="cc-create-limit">{t("courseLimitNote")}</p>
      )}

      <p className="cc-create-note">
        {t("freezeNote")} {t("sharingNotice")}
      </p>

      {actionState.status === "error" && actionState.formError && (
        <ErrorMessage role="alert" className="cc-create-form-error">
          {actionState.formError}
        </ErrorMessage>
      )}

      <Button variant="primary" type="submit" fullWidth="phones" busy={pending}>
        {pending ? t("creating") : t("create")}
      </Button>
    </form>
  );
}
