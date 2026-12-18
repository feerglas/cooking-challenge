import { act } from "react";
import { describe, expect, it } from "vitest";
import type { CreateChallengeState } from "@/challenges/create";
import { routing, type Locale } from "@/i18n/routing";
import {
  click,
  create,
  fill,
  openCreator,
  type Creator,
} from "../setup/creator";
import { expectNoOverflowAtEveryViewport } from "../setup/storyAssertions";

function latestPayload(locale: Locale) {
  const data = create.mock.lastCall?.[1];
  expect(data?.get("locale")).toBe(locale);
  return JSON.parse(String(data?.get("payload")));
}

function checkDraft(page: Creator) {
  expect(page.cards()).toHaveLength(1);
  expect(page.course().name).toHaveValue("Garden starter");
}

describe.each(routing.locales)("Submitting a challenge (%s)", (locale) => {
  it("announces a rate-limit warning without erasing the course", async () => {
    const page = await openCreator(locale);
    const { ui, button, screen, course } = page;
    create.mockResolvedValueOnce({
      status: "error",
      formError: ui.rateLimitError,
    });
    await fill(course().name, "Garden starter");
    await click(
      page.container.querySelector<HTMLButtonElement>(".cc-picker-option")!,
    );
    await click(button(ui.preview));
    expect(create).not.toHaveBeenCalled();
    await click(button(ui.create));
    const error = await screen.findByRole("alert");
    expect(error.textContent).toBe(ui.rateLimitError);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(latestPayload(locale).courses[0].name).toBe("Garden starter");
    checkDraft(page);
    await expectNoOverflowAtEveryViewport(page.container);
  });

  it("disables submit with a localized busy label until the action settles", async () => {
    const page = await openCreator(locale);
    const { ui, button, screen, course } = page;
    const request = Promise.withResolvers<CreateChallengeState>();
    create.mockReturnValueOnce(request.promise);
    await fill(course().name, "Garden starter");
    await click(
      page.container.querySelector<HTMLButtonElement>(".cc-picker-option")!,
    );
    await click(button(ui.preview));
    expect(create).not.toHaveBeenCalled();
    await click(button(ui.create));
    try {
      const busy = await screen.findByRole("button", { name: ui.creating });
      expect(busy).toBeDisabled();
      expect(busy).toHaveAttribute("aria-busy", "true");
      checkDraft(page);
      await expectNoOverflowAtEveryViewport(page.container);
    } finally {
      await act(async () =>
        request.resolve({ status: "error", formError: ui.rateLimitError }),
      );
    }
    expect(await screen.findByText(ui.rateLimitError)).toBeVisible();
    expect(button(ui.preview)).toBeEnabled();
    expect(button(ui.preview)).not.toHaveAttribute("aria-busy");
    checkDraft(page);
  });
});

it("rejects duplicate ingredients and allows deselection when all five slots are used", async () => {
  const { ui, course } = await openCreator();
  const { fields, control, chip, search: input } = course();
  const tomato = control("Tomato");
  await click(tomato);
  expect(tomato).toHaveAttribute("aria-pressed", "true");
  expect(chip("Tomato")).toBeVisible();

  await fill(input, "tomato");
  expect(fields.getByText(ui.duplicateIngredient)).toBeVisible();
  expect(input).toHaveAttribute("aria-invalid", "true");
  await click(control(ui.add));
  expect(chip("Tomato")).toBeVisible();
  expect(fields.getByText(ui.count.replace("{n}", "1"))).toBeVisible();

  for (const ingredient of ["smoked salt", "lemon zest", "mint", "basil"]) {
    await fill(input, ` ${ingredient} `);
    await click(control(ui.add));
    expect(chip(ingredient)).toBeVisible();
    expect(input).toHaveValue("");
  }
  expect(fields.getByText(ui.count.replace("{n}", "5"))).toBeVisible();
  expect(fields.getByText(ui.swapHint)).toBeVisible();
  await click(control(ui.nextCategory));
  await click(control("Carrot"));
  const dialog = document.querySelector("dialog")!;
  expect(dialog.open).toBe(true);
  await click(dialog.querySelector<HTMLButtonElement>(".cc-swap")!);
  expect(chip("Carrot")).toBeVisible();
  expect(control("Tomato")).toHaveAttribute("aria-pressed", "false");
  await click(control("Carrot"));
  expect(fields.getByText(ui.count.replace("{n}", "4"))).toBeVisible();
  expect(fields.queryByText(ui.swapHint)).toBeNull();
});

it("focuses the described error, clears each field independently and submits both edited courses", async () => {
  const { course, cards, ui, button } = await openCreator();
  const first = course();
  await click(button(ui.preview));
  expect(await first.fields.findByText(ui.courseNameError)).toBeVisible();
  expect(first.fields.getByText(ui.courseIngredientError)).toBeVisible();
  expect(first.name).toHaveFocus();
  expect(first.name).toHaveAttribute("aria-invalid", "true");
  expect(first.name).toHaveAccessibleDescription(ui.courseNameError);
  const errorId = first.name.getAttribute("aria-describedby");
  expect(errorId).toBeTruthy();
  expect(document.getElementById(errorId!)?.textContent).toBe(
    ui.courseNameError,
  );
  expect(create).not.toHaveBeenCalled();

  await fill(first.name, "Garden starter");
  expect(first.fields.queryByText(ui.courseNameError)).toBeNull();

  expect(first.fields.getByText(ui.courseIngredientError)).toBeVisible();
  await click(first.control("Tomato"));
  expect(first.fields.queryByText(ui.courseIngredientError)).toBeNull();
  await fill(first.search, "smoked salt");
  await click(first.control(ui.add));
  expect(first.chip("smoked salt")).toBeVisible();

  expect(
    first.chip("smoked salt").querySelector('[data-ingredient="smoked-salt"]'),
  ).toBeVisible();
  await click(button(ui.addCourse));
  expect(cards()).toHaveLength(2);
  const second = course(2);
  await fill(second.name, "Second course");
  expect(second.name).toHaveValue("Second course");
  expect(second.name).toHaveFocus();
  expect(first.card).not.toBeInTheDocument();
  await click(second.control("Tomato"));
  expect(second.chip("Tomato")).toBeVisible();

  await click(button(ui.preview));
  expect(create).not.toHaveBeenCalled();
  await click(button(ui.create));
  expect(create).toHaveBeenCalledTimes(1);
  const tomato = { kind: "catalogue", slug: "tomato" };
  expect(latestPayload("en")).toEqual({
    courses: [
      {
        name: "Garden starter",
        illustration: "auto",
        ingredients: [tomato, { kind: "custom", name: "smoked salt" }],
      },
      { name: "Second course", illustration: "auto", ingredients: [tomato] },
    ],
  });
  expect(cards()).toHaveLength(2);
  expect(course(2).name).toHaveValue("Second course");
  await click(cards()[0] as HTMLElement);
  expect(course(1).name).toHaveValue("Garden starter");
});

it("starts fresh on return, resets the last course and caps the editor at ten", async () => {
  const previous = await openCreator();
  await fill(previous.course().name, "Previous course");
  await previous.close();
  const { course, cards, ui, screen, button } = await openCreator();
  expect(cards()).toHaveLength(1);
  expect(course().name).toHaveValue("");

  await click(button(ui.removeCourse));
  await click(button(ui.confirmRemove));
  expect(cards()).toHaveLength(1);
  expect(course().name).toHaveFocus();
  expect(course().name).toHaveValue("");
  expect(create).not.toHaveBeenCalled();
  for (let total = 2; total <= 10; total++) {
    await click(button(ui.addCourse));
    expect(cards()).toHaveLength(total);
  }
  expect(button(ui.addCourse)).toBeDisabled();
  expect(screen.getByText(ui.courseLimitNote)).toBeVisible();
});
