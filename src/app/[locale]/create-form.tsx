"use client";

import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef, useState } from "react";
import type { PrefillIngredient } from "@/challenges/read";
import { Button } from "@/components/Button/Button";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import { CourseTabs } from "@/components/CourseTabs/CourseTabs";
import { Dialog } from "@/components/Dialog/Dialog";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Icon } from "@/components/Icon/Icon";
import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
import type { IngredientCatalogueGroup } from "@/components/IngredientPicker/IngredientPicker";
import { MenuList } from "@/components/MenuList/MenuList";
import { useSwitchState, type SwitchSlot } from "@/i18n/locale-switch";
import type { Locale } from "@/i18n/routing";
import {
  appendCourse,
  courseLimit,
  ingredientLabels,
  ingredientLimit,
  removeCourse,
  startDraft,
  submission,
  type InitialCourse,
} from "./course-draft";
import { useCreation } from "./use-creation";

const editor: SwitchSlot<ReturnType<typeof startDraft>> = Symbol("creator");

interface CreateFormProps {
  locale: Locale;
  initialCourses?: readonly InitialCourse[];
  catalogue: IngredientCatalogueGroup[];
  slugByName: Record<string, string>;
}

export function CreateForm({
  locale,
  initialCourses,
  catalogue,
  slugByName,
}: CreateFormProps) {
  const ui = useTranslations("ui");
  const [draft, change] = useSwitchState(editor, startDraft(initialCourses));
  const { courses, active } = draft;
  const { id, name, ingredients } = courses[active];
  const display = ingredientLabels(slugByName);
  const full = courses.length >= courseLimit;
  const focusName = useRef(false);
  const [removing, setRemoving] = useState(false);
  const [swap, setSwap] = useState<PrefillIngredient | null>(null);
  const activate = (index: number) =>
    change((current) => ({ ...current, active: index }));
  const { form, submit, problems, clear, pending, message, review, setReview } =
    useCreation(courses, activate);
  const tabLabel = (i: number) =>
    courses[i].name.trim() || ui("courseLegend", { n: i + 1 });

  useLayoutEffect(() => {
    if (!focusName.current) return;
    focusName.current = false;
    form.current
      ?.querySelector<HTMLInputElement>(".cc-course-name input")
      ?.focus();
  }, [form, id]);

  function edit(fields: Partial<InitialCourse>) {
    clear(id, fields.ingredients ? "ingredientError" : "nameError");
    change((current) => ({
      ...current,
      courses: current.courses.map((c) =>
        c.id === id ? { ...c, ...fields } : c,
      ),
    }));
  }

  function remove(index: number) {
    edit({ ingredients: ingredients.filter((_, i) => i !== index) });
  }

  function pick(item: PrefillIngredient) {
    // A custom entry and a catalogue label can coincide after translation.
    // Prefer the catalogue slug; individual chips still remove by position.
    const bySlug = ingredients.findIndex(
      (other) =>
        item.kind === "catalogue" &&
        other.kind === "catalogue" &&
        other.slug === item.slug,
    );
    const match =
      bySlug >= 0
        ? bySlug
        : ingredients.findIndex(
            (other) =>
              display(other).name.toLowerCase() === item.name.toLowerCase(),
          );
    if (match >= 0) {
      if (item.kind === "catalogue") remove(match);
    } else if (ingredients.length === ingredientLimit) setSwap(item);
    else edit({ ingredients: [...ingredients, item] });
  }

  return (
    <form id="cc-create" method="post" noValidate onSubmit={submit} ref={form}>
      <input type="hidden" name="locale" value={locale} />
      <input
        type="hidden"
        name="payload"
        value={JSON.stringify(submission(courses))}
      />
      {message && (
        <ErrorMessage className="cc-create-form-error" role="alert">
          {message}
        </ErrorMessage>
      )}
      <CourseTabs
        active={active}
        full={full}
        onSelect={activate}
        courses={courses.map(({ id }, i) => ({
          id,
          label: tabLabel(i),
          invalid: !!(problems[id]?.ingredientError || problems[id]?.nameError),
        }))}
        onAdd={() => {
          focusName.current = true;
          change(appendCourse);
        }}
      />
      {full && <p className="cc-create-limit">{ui("courseLimitNote")}</p>}
      <div id="active-course" role="tabpanel" aria-labelledby={`tab-${id}`}>
        <CourseCard
          key={id}
          index={active + 1}
          name={name}
          {...problems[id]}
          ingredients={ingredients.map(display)}
          catalogue={catalogue}
          slugByName={slugByName}
          onNameChange={(value) => edit({ name: value })}
          onRemoveCourse={() => setRemoving(true)}
          onRemoveIngredient={remove}
          onToggleIngredient={(label) =>
            pick({ kind: "catalogue", name: label, slug: slugByName[label] })
          }
          onAddCustomIngredient={(label) =>
            pick({ kind: "custom", name: label.trim() })
          }
        />
      </div>
      {review && (
        <Dialog
          title={ui("createHeading")}
          close={() => setReview(false)}
          pending={pending}
        >
          <MenuList
            compact
            courses={courses.map((c) => ({
              name: c.name,
              ingredients: c.ingredients.map(display),
            }))}
          />
          <p className="cc-create-note">
            {ui("freezeNote")} {ui("sharingNotice")}
          </p>
          <div className="cc-dialog-actions">
            <Button disabled={pending} onClick={() => setReview(false)}>
              {ui("keepEditing")}
            </Button>
            <Button busy={pending} type="submit" variant="primary">
              {ui(pending ? "creating" : "create")} <Icon name="arrow" />
            </Button>
          </div>
        </Dialog>
      )}
      {removing && (
        <Dialog
          title={ui("removeQuestion", { name: tabLabel(active) })}
          close={() => setRemoving(false)}
        >
          <p>{ui("removeWarning")}</p>
          <div className="cc-dialog-actions">
            <Button onClick={() => setRemoving(false)}>{ui("cancel")}</Button>
            <Button
              variant="primary"
              onClick={() => {
                focusName.current = true;
                change(removeCourse);
                setRemoving(false);
              }}
            >
              {ui("confirmRemove")}
            </Button>
          </div>
        </Dialog>
      )}
      {swap && (
        <Dialog
          title={ui("swapTitle", { name: swap.name })}
          close={() => setSwap(null)}
        >
          <p>{ui("swapQuestion")}</p>
          {ingredients.map(display).map((item, index) => (
            <button
              key={index}
              type="button"
              className="cc-swap"
              onClick={() => {
                edit({ ingredients: ingredients.with(index, swap) });
                setSwap(null);
              }}
            >
              <IngredientArt {...item} />
              {item.name}
              <Icon name="arrow" />
            </button>
          ))}
        </Dialog>
      )}
    </form>
  );
}
