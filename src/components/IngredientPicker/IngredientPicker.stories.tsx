import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import {
  IngredientPicker,
  type IngredientCatalogueGroup,
} from "./IngredientPicker";

const meta = {
  component: IngredientPicker,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof IngredientPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

// The sample catalogue and selections are data, not interface copy: the
// shipped catalogue is localized data that arrives through props
// (DRAFT-18), and these names are the ones docs/design/components.html
// and docs/design/create.html show.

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

// A fresh course's picker: nothing selected, every chip pressable, and
// the custom-ingredient Add disabled while its input is empty (doc-5).
export const WithoutSelections: Story = {
  args: {
    catalogue,
    selected: [],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("searchbox", { name: labels.searchIngredients }),
    ).toBeVisible();
    await expect(canvas.getByText(labels.pickerHint)).toBeVisible();
    // The custom row sits directly under the search and hint, before the
    // grouped catalogue options.
    const custom = canvas.getByRole("textbox", {
      name: labels.addOwnIngredient,
    });
    const vegetables = canvas.getByText("Vegetables");
    await expect(custom).toBeVisible();
    await expect(
      custom.compareDocumentPosition(vegetables) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // One group per catalogue category, each with its toggle tiles.
    await expect(canvas.getByText("Fruits")).toBeVisible();
    await expect(canvas.getByText("Herbs")).toBeVisible();
    // Pressing a tile hands the toggle to the course.
    const tile = canvas.getByRole("button", { name: "Radish", pressed: false });
    await expect(getComputedStyle(tile).cursor).toBe("pointer");
    await userEvent.click(tile);
    await expect(args.onToggle).toHaveBeenCalledWith("Radish");
    // The custom input is empty, so Add is disabled.
    await expect(
      canvas.getByRole("button", { name: labels.add }),
    ).toBeDisabled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Two ingredients already chosen: their chips render pressed, the rest
// stay available, and the count shows what the course holds.
export const WithSelections: Story = {
  args: {
    catalogue,
    selected: ["Fennel", "Orange"],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Fennel", pressed: true }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Orange", pressed: true }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Pear", pressed: false }),
    ).toBeVisible();
    await expect(canvas.getByText("Vegetables")).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Filtered results (TASK-33): typing in the search narrows the groups
// in place while the hint and custom row stay reachable above them.
export const FilteredResults: Story = {
  args: {
    catalogue,
    selected: [],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const search = canvas.getByRole("searchbox", {
      name: labels.searchIngredients,
    });
    await userEvent.type(search, "pe");
    await expect(
      canvas.getByRole("button", { name: "Peas", pressed: false }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Pear", pressed: false }),
    ).toBeVisible();
    await expect(canvas.queryByText("Radish")).toBeNull();
    await expect(canvas.queryByText("Herbs")).toBeNull();
    await expect(canvas.getByText(labels.pickerHint)).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: labels.addOwnIngredient }),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Long catalogue names wrap inside their toggle tiles at every viewport
// and in the longer-label locales: no horizontal overflow (doc-4).
const longNameCatalogue = [
  {
    category: "Légumes",
    ingredients: [
      "Pommes de terre à chair ferme",
      "Choux de Bruxelles",
      "Cavoletti di Bruxelles",
      "Tomates cerises",
    ],
  },
] as const satisfies readonly IngredientCatalogueGroup[];

export const LongNames: Story = {
  args: {
    catalogue: longNameCatalogue,
    selected: ["Pommes de terre à chair ferme"],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", {
        name: "Pommes de terre à chair ferme",
        pressed: true,
      }),
    ).toBeVisible();
    await expect(canvas.getByText("Légumes")).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A search with no hits: the catalogue groups give way to the one
// localized sentence (doc-5 states).
export const SearchNoMatches: Story = {
  args: {
    catalogue,
    selected: [],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const search = canvas.getByRole("searchbox", {
      name: labels.searchIngredients,
    });
    await userEvent.type(search, "cloudberry");
    await expect(canvas.getByText(labels.noIngredientMatches)).toBeVisible();
    await expect(canvas.queryByText("Vegetables")).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The five-ingredient course limit: the note shows, unselected chips are
// blocked and ignore presses, and a selected chip still toggles off
// (doc-5: adds blocked, removal allowed).
export const LimitReached: Story = {
  args: {
    catalogue,
    selected: ["Leek", "Peas", "Mint", "Sage", "Dill"],
    limitReached: true,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(canvas.getByText(labels.pickerLimitNote)).toBeVisible();
    const blocked = canvas.getByRole("button", { name: "Basil" });
    await expect(blocked).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(blocked).cursor).not.toBe("pointer");
    await userEvent.click(blocked);
    await expect(args.onToggle).not.toHaveBeenCalled();
    const selected = canvas.getByRole("button", {
      name: "Mint",
      pressed: true,
    });
    await expect(getComputedStyle(selected).cursor).toBe("pointer");
    await userEvent.click(selected);
    await expect(args.onToggle).toHaveBeenCalledWith("Mint");
    // The limit blocks the custom path too: Add stays disabled even
    // with text in the input, and nothing reaches the course.
    const custom = canvas.getByRole("textbox", {
      name: labels.addOwnIngredient,
    });
    await userEvent.type(custom, "smoked salt");
    await expect(
      canvas.getByRole("button", { name: labels.add }),
    ).toBeDisabled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A custom ingredient the course already holds: refused in place with
// the localized message, nothing sent. A new one is trimmed on add.
export const DuplicateCustom: Story = {
  args: {
    catalogue,
    selected: ["Mint"],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const custom = canvas.getByRole("textbox", {
      name: labels.addOwnIngredient,
    });
    await userEvent.type(custom, "Mint");
    await expect(custom).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText(labels.duplicateIngredient)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: labels.add }));
    await expect(args.onAddCustom).not.toHaveBeenCalled();
    // Any spelling of a held ingredient is refused: a course holding
    // Mint never accepts mint on top of it.
    await userEvent.clear(custom);
    await userEvent.type(custom, "mint");
    await expect(canvas.getByText(labels.duplicateIngredient)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: labels.add }));
    await expect(args.onAddCustom).not.toHaveBeenCalled();
    // A new ingredient is trimmed and handed to the course.
    await userEvent.clear(custom);
    await userEvent.type(custom, " smoked salt ");
    await userEvent.click(canvas.getByRole("button", { name: labels.add }));
    await expect(args.onAddCustom).toHaveBeenCalledWith("smoked salt");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
