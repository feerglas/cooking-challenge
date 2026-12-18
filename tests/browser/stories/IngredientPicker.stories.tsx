import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import { IngredientPicker } from "@/components/IngredientPicker/IngredientPicker";
import { type Locale, routing } from "@/i18n/routing";
import {
  expectNoOverflowAtEveryViewport as checkWidths,
  uiLabelsFor,
} from "../../setup/storyAssertions";
import { courseCatalogue, fullSelection } from "./courseExamples";

const meta = {
  title: "components/IngredientPicker",
  parameters: { layout: "fullscreen" },
  component: IngredientPicker,
  args: {
    catalogue: courseCatalogue,
    selected: [],
    limitReached: false,
    onToggle: fn(),
    onAddCustom: fn(),
  },
} satisfies Meta<typeof IngredientPicker>;
export default meta;

type Story = StoryObj<typeof meta>;

function fields(element: HTMLElement, locale: Locale = routing.defaultLocale) {
  const ui = uiLabelsFor(locale);
  const screen = within(element);
  return {
    screen,
    ui,
    query: screen.getByRole("searchbox", { name: ui.searchIngredients }),
    category: () => screen.getByRole("combobox", { name: ui.category }),
    add: () => screen.getByRole("button", { name: ui.add }),
    option: (name: string, pressed = false) =>
      screen.getByRole("button", { name, pressed }),
  };
}

export const WithoutSelections: Story = {
  async play({ canvasElement, globals, userEvent, args }) {
    const { screen, ui, query, category, option } = fields(
      canvasElement,
      globals.locale,
    );
    await expect(query).toHaveAttribute("placeholder", ui.findOrAdd);
    await expect(category()).toHaveDisplayValue(ui.quickAdd);
    await userEvent.click(option("Radish"));
    await expect(args.onToggle).toHaveBeenCalledWith("Radish");
    await userEvent.click(
      screen.getByRole("button", { name: ui.prevCategory }),
    );
    await expect(category()).toHaveDisplayValue("Herbs");
    await expect(option("Basil")).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: ui.nextCategory }),
    );
    await expect(category()).toHaveDisplayValue(ui.quickAdd);
    await checkWidths(canvasElement);
  },
};

export const WithSelections: Story = {
  args: { selected: ["Fennel", "Orange"] },
  async play({ canvasElement, globals, userEvent }) {
    const { category, option } = fields(canvasElement, globals.locale);
    await expect(option("Fennel", true)).toBeVisible();
    await userEvent.selectOptions(category(), "Fruits");
    await expect(option("Orange", true)).toBeVisible();
    await expect(option("Pear")).toBeVisible();
    await checkWidths(canvasElement);
  },
};

export const FilteredResults: Story = {
  async play({ canvasElement, globals, userEvent, args }) {
    const { screen, query, option } = fields(canvasElement, globals.locale);
    await userEvent.type(query, "pe");
    for (const match of ["Peas", "Pear"])
      await expect(option(match)).toBeVisible();
    await expect(screen.queryByText("Radish")).toBeNull();
    await userEvent.type(query, "ar{Enter}");
    await expect(args.onToggle).toHaveBeenCalledWith("Pear");
    await expect(args.onAddCustom).not.toHaveBeenCalled();
    await expect(query).toHaveValue("");
    await checkWidths(canvasElement);
  },
};

const potato = "Pommes de terre à chair ferme";
export const LongNames: Story = {
  args: {
    selected: [potato],
    catalogue: [
      {
        category: "Légumes",
        ingredients: [
          potato,
          "Choux de Bruxelles",
          "Cavoletti di Bruxelles",
          "Tomates cerises",
        ],
      },
    ],
  },
  async play({ canvasElement, globals }) {
    const { option } = fields(canvasElement, globals.locale);

    await expect(option(potato, true)).toBeVisible();
    await checkWidths(canvasElement);
  },
};

export const SearchNoMatches: Story = {
  async play({ canvasElement, userEvent, globals }) {
    const { screen, query, ui } = fields(canvasElement, globals.locale);
    await userEvent.type(query, "cloudberry");
    await expect(screen.getByText(ui.noIngredientMatches)).toBeVisible();
    await expect(screen.queryByText("Vegetables")).toBeNull();
    await expect(
      screen.queryAllByRole("button", { pressed: false }),
    ).toHaveLength(0);
    await checkWidths(canvasElement);
  },
};

export const LimitReached: Story = {
  args: { limitReached: true, selected: fullSelection },
  async play({ canvasElement, globals, userEvent, args }) {
    const { category, option, query } = fields(canvasElement, globals.locale);
    await userEvent.selectOptions(category(), "Herbs");
    await userEvent.click(option("Mint", true));
    await expect(args.onToggle).toHaveBeenCalledWith("Mint");
    await userEvent.click(option("Basil"));
    await expect(args.onToggle).toHaveBeenCalledWith("Basil");
    await userEvent.type(query, "smoked salt{Enter}");
    await expect(args.onAddCustom).toHaveBeenCalledWith("smoked salt");
    await checkWidths(canvasElement);
  },
};

export const DuplicateCustom: Story = {
  args: { selected: ["Mint"] },
  async play({ canvasElement, userEvent, globals, args }) {
    const {
      screen,
      ui,
      query: custom,
      add,
    } = fields(canvasElement, globals.locale);
    for (const duplicate of ["Mint", "mint", "  MiNt "]) {
      await userEvent.type(custom, duplicate);
      await expect(custom).toHaveAttribute("aria-invalid", "true");
      await expect(custom).toHaveAccessibleDescription(ui.duplicateIngredient);
      await expect(screen.getByText(ui.duplicateIngredient)).toBeVisible();
      await userEvent.click(add());
      await expect(args.onAddCustom).not.toHaveBeenCalled();
      await userEvent.clear(custom);
    }
    await userEvent.type(custom, " smoked salt ");
    await expect(custom).not.toHaveAttribute("aria-invalid");
    await userEvent.click(add());
    await expect(args.onAddCustom).toHaveBeenCalledWith("smoked salt");
    await expect(custom).toHaveValue("");
    await checkWidths(canvasElement);
  },
};
