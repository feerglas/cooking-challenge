import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";
import type { IngredientCatalogueGroup } from "../IngredientPicker/IngredientPicker";

import { CourseCard } from "./CourseCard";

const meta = {
  component: CourseCard,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CourseCard>;

export default meta;

type Story = StoryObj<typeof meta>;

// The sample names are data, not interface copy (doc-5): course names
// and ingredients are the creator's own words, and the catalogue is
// localized data that arrives through props. The samples are the ones
// docs/design/create.html and docs/design/challenge.html show.

const catalogue = [
  {
    category: "Vegetables",
    ingredients: ["Radish", "Peas", "Leek", "Beetroot", "Fennel"],
  },
  {
    category: "Fruits",
    ingredients: ["Apple", "Orange", "Pear", "Lemon", "Fig"],
  },
  { category: "Herbs", ingredients: ["Mint", "Sage", "Dill", "Basil"] },
] as const satisfies readonly IngredientCatalogueGroup[];

const handlers = {
  onNameChange: fn(),
  onRemoveCourse: fn(),
  onTogglePicker: fn(),
  onRemoveIngredient: fn(),
  onToggleIngredient: fn(),
  onAddCustomIngredient: fn(),
  onPickIllustration: fn(),
};

// A card the creator just appended (doc-6 course-enter plays): empty,
// count 0 of 5, picker closed, every control wired.
export const Empty: Story = {
  args: {
    index: 1,
    name: "",
    ingredients: [],
    catalogue,
    pickerOpen: false,
    justAdded: true,
    ...handlers,
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    // The fieldset's accessible name is the visually hidden legend, so
    // the repeated labels stay unambiguous (doc-5).
    const card = canvas.getByRole("group", {
      name: labels.courseLegend.replace("{n}", "1"),
    });
    await expect(card).toBeVisible();
    const nameInput = canvas.getByRole("textbox", { name: labels.courseName });
    await expect(nameInput).toHaveValue("");
    await expect(
      canvas.getByText(labels.count.replace("{n}", "0")),
    ).toBeVisible();
    await userEvent.type(nameInput, "A");
    await expect(args.onNameChange).toHaveBeenCalledWith("A");
    await userEvent.click(
      canvas.getByRole("button", { name: labels.removeCourse }),
    );
    await expect(args.onRemoveCourse).toHaveBeenCalled();
    const toggle = canvas.getByRole("button", { name: labels.addIngredients });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await expect(args.onTogglePicker).toHaveBeenCalled();
    // The illustration chooser sits inside the fieldset after the
    // ingredient controls (TASK-25 AC #12).
    const chooserTrigger = within(card).getByRole("button", {
      name: `${labels.illustration} ${labels.illustrationAuto}`,
    });
    await expect(chooserTrigger).toBeVisible();
    await expect(chooserTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(chooserTrigger).not.toHaveAttribute("aria-describedby");
    await expect(canvasElement.querySelector(".cc-chooser-helper")).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A picked character on the card: the chooser trigger shows its
// thumbnail and localized name inside the fieldset, and the menu opens
// with the character checked.
export const IllustrationPicked: Story = {
  args: {
    index: 1,
    name: "Garden starter",
    ingredients: ["Fennel", "Orange"],
    catalogue,
    pickerOpen: false,
    illustration: "toast",
    ...handlers,
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const card = canvas.getByRole("group", {
      name: labels.courseLegend.replace("{n}", "1"),
    });
    const trigger = within(card).getByRole("button", {
      name: `${labels.illustration} ${labels.characterNames.toast}`,
    });
    await expect(trigger).toBeVisible();
    await expect(trigger.querySelector(".cc-art")).toBeInTheDocument();
    await userEvent.click(trigger);
    const checked = canvas.getByRole("radio", {
      name: labels.characterNames.toast,
    });
    await expect(checked).toHaveAttribute("aria-checked", "true");
    // The widest composition: the full menu open inside the card at all
    // five doc-4 viewports.
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.click(
      canvas.getByRole("radio", { name: labels.characterNames.melon }),
    );
    await expect(args.onPickIllustration).toHaveBeenCalledWith("melon");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Partly filled, picker open: the composition the create screen shows
// after the creator taps Add ingredients (picker-enter plays).
export const PartlyFilled: Story = {
  args: {
    index: 2,
    name: "Garden starter",
    ingredients: ["Fennel", "Orange"],
    catalogue,
    pickerOpen: true,
    ...handlers,
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("textbox", { name: labels.courseName }),
    ).toHaveValue("Garden starter");
    await expect(
      canvas.getByText(labels.count.replace("{n}", "2")),
    ).toBeVisible();
    // Selected ingredients render as removable chips.
    const chip = canvas.getByRole("button", {
      name: labels.removeIngredient.replace("{name}", "Fennel"),
    });
    await userEvent.click(chip);
    await expect(args.onRemoveIngredient).toHaveBeenCalledWith("Fennel", 0);
    // The picker is expanded inside the card.
    const toggle = canvas.getByRole("button", { name: labels.addIngredients });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("searchbox", { name: labels.searchIngredients }),
    ).toBeVisible();
    await expect(canvas.getByText(labels.pickerHint)).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Full at 5 of 5 with the picker open: the limit note shows, unselected
// catalogue chips are blocked, the selected ones still toggle off.
export const FullAtLimit: Story = {
  args: {
    index: 4,
    name: "Main dish",
    ingredients: ["Leek", "Peas", "Mint", "Sage", "Dill"],
    catalogue,
    pickerOpen: true,
    ...handlers,
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByText(labels.count.replace("{n}", "5")),
    ).toBeVisible();
    await expect(canvas.getByText(labels.pickerLimitNote)).toBeVisible();
    const blocked = canvas.getByRole("button", { name: "Basil" });
    await expect(blocked).toHaveAttribute("aria-disabled", "true");
    const selected = canvas.getByRole("button", {
      name: "Mint",
      pressed: true,
    });
    await userEvent.click(selected);
    await expect(args.onToggleIngredient).toHaveBeenCalledWith("Mint");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The refused submit of doc-5: the name error under the input it
// describes, the ingredient error under the chips, both tied through
// aria-describedby, and the first invalid field is where focus goes on
// the page (DRAFT-9).
export const Invalid: Story = {
  args: {
    index: 2,
    name: "",
    ingredients: [],
    catalogue,
    pickerOpen: false,
    nameError: true,
    ingredientError: true,
    ...handlers,
  },
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const nameInput = canvas.getByRole("textbox", { name: labels.courseName });
    await expect(nameInput).toHaveAttribute("aria-invalid", "true");
    await expect(nameInput).toHaveAccessibleDescription(labels.courseNameError);
    await expect(canvas.getByText(labels.courseNameError)).toBeVisible();
    const toggle = canvas.getByRole("button", { name: labels.addIngredients });
    await expect(toggle).toHaveAccessibleDescription(
      labels.courseIngredientError,
    );
    await expect(canvas.getByText(labels.courseIngredientError)).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The read-only card of the challenge view: the course's name as the
// card title, its ingredients as plain chips, no controls at all. A
// long unbroken name wraps, nothing truncates (doc-3 has no cap).
const longUnbrokenIngredient =
  "darkchocolatewithtoastedhazelnutsandsmokedseasalt";

export const ReadOnly: Story = {
  args: {
    index: 1,
    name: "Late summer supper under the fig tree",
    ingredients: ["Barley", longUnbrokenIngredient, "Butter"],
    readOnly: true,
    illustration: "pear",
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", {
        level: 2,
        name: "Late summer supper under the fig tree",
      }),
    ).toBeVisible();
    await expect(canvas.getByText(longUnbrokenIngredient)).toBeVisible();
    await expect(canvasElement.querySelector(".cc-scene svg")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const JustCreated: Story = {
  args: { ...ReadOnly.args, compactIllustration: true },
  async play({ canvasElement }) {
    await expect(canvasElement.querySelector(".cc-art-panel")).toBeVisible();
    await expect(within(canvasElement).queryByRole("button")).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
