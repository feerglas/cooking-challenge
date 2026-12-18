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
    custom: screen.getByRole("textbox", { name: ui.addOwnIngredient }),
    add: screen.getByRole("button", { name: ui.add }),
    option: (name: string, pressed = false) =>
      screen.getByRole("button", { name, pressed }),
  };
}

export const WithoutSelections: Story = {
  async play({ canvasElement, globals, userEvent, args }) {
    const { screen, ui, query, custom, add, option } = fields(
      canvasElement,
      globals.locale,
    );
    const hint = screen.getByText(ui.pickerHint);
    const headings = courseCatalogue.map(({ category }) =>
      screen.getByText(category),
    );
    const order = [query, hint, custom, ...headings];
    for (const [index, node] of order.entries()) {
      await expect(node).toBeVisible();
      if (index > 0) {
        const position = order[index - 1].compareDocumentPosition(node);
        await expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      }
    }
    const radish = option("Radish");
    await expect(getComputedStyle(radish).cursor).toBe("pointer");
    await userEvent.click(radish);
    await expect(args.onToggle).toHaveBeenCalledWith("Radish");
    await expect(add).toBeDisabled();
    await checkWidths(canvasElement);
  },
};

export const WithSelections: Story = {
  args: { selected: ["Fennel", "Orange"] },
  async play({ canvasElement, globals }) {
    const { screen, option } = fields(canvasElement, globals.locale);
    for (const name of ["Fennel", "Orange"]) {
      await expect(option(name, true)).toBeVisible();
    }
    await expect(option("Pear")).toBeVisible();
    await expect(screen.getByText("Vegetables")).toBeVisible();
    await checkWidths(canvasElement);
  },
};

export const FilteredResults: Story = {
  async play({ canvasElement, userEvent, globals }) {
    const { screen, query, option, custom, ui } = fields(
      canvasElement,
      globals.locale,
    );
    await userEvent.type(query, "pe");
    for (const match of ["Peas", "Pear"]) {
      await expect(option(match)).toBeVisible();
    }
    await expect(screen.queryByText("Radish")).toBeNull();
    await expect(screen.queryByText("Herbs")).toBeNull();
    await expect(screen.getByText(ui.pickerHint)).toBeVisible();
    await expect(custom).toBeVisible();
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
    const { screen, option } = fields(canvasElement, globals.locale);
    await expect(screen.getByText("Légumes")).toBeVisible();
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
  async play({ canvasElement, userEvent, globals, args }) {
    const { screen, ui, option, custom, add } = fields(
      canvasElement,
      globals.locale,
    );
    await expect(screen.getByText(ui.pickerLimitNote)).toBeVisible();
    const basil = option("Basil");
    const mint = option("Mint", true);
    await expect(basil).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(basil).cursor).not.toBe("pointer");
    await userEvent.click(basil);
    await expect(args.onToggle).not.toHaveBeenCalled();
    await expect(getComputedStyle(mint).cursor).toBe("pointer");
    await userEvent.click(mint);
    await expect(args.onToggle).toHaveBeenCalledWith("Mint");
    await userEvent.type(custom, "smoked salt");
    await expect(add).toBeDisabled();
    await userEvent.click(add);
    await expect(args.onAddCustom).not.toHaveBeenCalled();
    await checkWidths(canvasElement);
  },
};

export const DuplicateCustom: Story = {
  args: { selected: ["Mint"] },
  async play({ canvasElement, userEvent, globals, args }) {
    const { screen, ui, custom, add } = fields(canvasElement, globals.locale);
    for (const duplicate of ["Mint", "mint", "  MiNt "]) {
      await userEvent.type(custom, duplicate);
      await expect(custom).toHaveAttribute("aria-invalid", "true");
      await expect(custom).toHaveAccessibleDescription(ui.duplicateIngredient);
      await expect(screen.getByText(ui.duplicateIngredient)).toBeVisible();
      await userEvent.click(add);
      await expect(args.onAddCustom).not.toHaveBeenCalled();
      await userEvent.clear(custom);
    }
    await userEvent.type(custom, " smoked salt ");
    await expect(custom).not.toHaveAttribute("aria-invalid");
    await userEvent.click(add);
    await expect(args.onAddCustom).toHaveBeenCalledWith("smoked salt");
    await expect(custom).toHaveValue("");
    await checkWidths(canvasElement);
  },
};
