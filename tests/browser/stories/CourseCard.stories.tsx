import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import { type Locale, routing } from "@/i18n/routing";
import {
  expectNoOverflowAtEveryViewport as checkWidths,
  uiLabelsFor,
} from "../../setup/storyAssertions";
import { courseCatalogue, fullSelection } from "./courseExamples";

const meta = {
  title: "components/CourseCard",
  component: CourseCard,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CourseCard>;
export default meta;

type Story = StoryObj<typeof meta>;

function editor(index: number, name = "", ingredients: string[] = []) {
  return {
    index,
    name,
    ingredients,
    catalogue: courseCatalogue,
    pickerOpen: false,
    onNameChange: fn(),
    onTogglePicker: fn(),
    onRemoveIngredient: fn(),
    onRemoveCourse: fn(),
    onToggleIngredient: fn(),
    onAddCustomIngredient: fn(),
    onPickIllustration: fn(),
  };
}

function course(
  element: HTMLElement,
  number: number,
  locale: Locale = routing.defaultLocale,
) {
  const ui = uiLabelsFor(locale);
  const card = within(element).getByRole("group", {
    name: ui.courseLegend.replace("{n}", String(number)),
  });
  const screen = within(card);
  const button = (name: string) => screen.getByRole("button", { name });
  return {
    card,
    screen,
    ui,
    button,
    field: screen.getByRole("textbox", { name: ui.courseName }),
    expand: button(ui.addIngredients),
    count: (n: number) => screen.getByText(ui.count.replace("{n}", String(n))),
  };
}

export const Empty: Story = {
  args: { ...editor(1), justAdded: true },
  async play({ args, globals, canvasElement, userEvent }) {
    const { card, ui, field, count, button, expand } = course(
      canvasElement,
      1,
      globals.locale,
    );
    await expect(card).toBeVisible();
    await expect(card).toHaveClass("cc-anim-course-enter");
    await expect(field).toHaveValue("");
    await expect(count(0)).toBeVisible();
    await userEvent.type(field, "A");
    await expect(args.onNameChange).toHaveBeenCalledWith("A");
    await userEvent.click(button(ui.removeCourse));
    await expect(args.onRemoveCourse).toHaveBeenCalled();
    await expect(expand).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(expand);
    await expect(args.onTogglePicker).toHaveBeenCalled();
    const artwork = button(`${ui.illustration} ${ui.illustrationAuto}`);
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("aria-expanded", "false");
    await expect(artwork).not.toHaveAttribute("aria-describedby");
    await expect(canvasElement.querySelector(".cc-chooser-helper")).toBeNull();
    await checkWidths(canvasElement);
  },
};

export const IllustrationPicked: Story = {
  args: {
    ...editor(1, "Garden starter", ["Fennel", "Orange"]),
    illustration: "toast",
  },
  async play({ canvasElement, globals, args, userEvent }) {
    const { screen, button, ui } = course(canvasElement, 1, globals.locale);
    const { toast, melon } = ui.characterNames;
    const artwork = button(`${ui.illustration} ${toast}`);
    await expect(artwork).toBeVisible();
    await expect(artwork.querySelector(".cc-art")).toBeInTheDocument();
    await userEvent.click(artwork);
    const checked = screen.getByRole("radio", { name: toast, checked: true });
    await expect(checked).toHaveFocus();
    await checkWidths(canvasElement);
    await userEvent.click(screen.getByRole("radio", { name: melon }));
    await expect(args.onPickIllustration).toHaveBeenCalledWith("melon");
    await expect(artwork).toHaveFocus();
    await checkWidths(canvasElement);
  },
};

export const PartlyFilled: Story = {
  args: {
    ...editor(2, "Garden starter", ["Fennel", "Orange"]),
    pickerOpen: true,
  },
  async play({ canvasElement, globals, userEvent, args }) {
    const { screen, button, count, field, ui, expand } = course(
      canvasElement,
      2,
      globals.locale,
    );
    await expect(field).toHaveValue("Garden starter");
    await expect(count(2)).toBeVisible();
    const remove = button(ui.removeIngredient.replace("{name}", "Fennel"));
    await userEvent.click(remove);
    await expect(args.onRemoveIngredient).toHaveBeenCalledWith("Fennel", 0);
    await expect(expand).toHaveAttribute("aria-expanded", "true");
    const search = screen.getByRole("searchbox", {
      name: ui.searchIngredients,
    });
    await expect(search).toBeVisible();
    await expect(screen.getByText(ui.pickerHint)).toBeVisible();
    await checkWidths(canvasElement);
  },
};

export const FullAtLimit: Story = {
  args: { ...editor(4, "Main dish", fullSelection), pickerOpen: true },
  async play({ canvasElement, userEvent, globals, args }) {
    const { count, screen, ui, button } = course(
      canvasElement,
      4,
      globals.locale,
    );
    await expect(count(5)).toBeVisible();
    await expect(screen.getByText(ui.pickerLimitNote)).toBeVisible();
    await expect(button("Basil")).toHaveAttribute("aria-disabled", "true");
    const mint = screen.getByRole("button", { name: "Mint", pressed: true });
    await userEvent.click(mint);
    await expect(args.onToggleIngredient).toHaveBeenCalledWith("Mint");
    await checkWidths(canvasElement);
  },
};

export const Invalid: Story = {
  args: { ...editor(2), ingredientError: true, nameError: true },
  async play({ canvasElement, globals }) {
    const { field, expand, screen, ui } = course(
      canvasElement,
      2,
      globals.locale,
    );
    await expect(field).toHaveAttribute("aria-invalid", "true");
    for (const [target, message] of [
      [field, ui.courseNameError],
      [expand, ui.courseIngredientError],
    ] as const) {
      await expect(screen.getByText(message)).toBeVisible();
      await expect(target).toHaveAccessibleDescription(message);
    }
    await checkWidths(canvasElement);
  },
};

function recipient(compactIllustration: boolean): Story {
  const longName = "darkchocolatewithtoastedhazelnutsandsmokedseasalt";
  const title = "Late summer supper under the fig tree";
  return {
    args: {
      name: title,
      ingredients: ["Barley", longName, "Butter"],
      index: 1,
      illustration: "pear",
      readOnly: true,
      compactIllustration,
    },
    async play({ canvasElement }) {
      const screen = within(canvasElement);
      const heading = screen.getByRole("heading", { name: title, level: 2 });
      await expect(heading).toBeVisible();
      await expect(screen.getByText(longName)).toBeVisible();
      await expect(screen.queryByRole("button")).toBeNull();
      const scene = canvasElement.querySelector(
        '.cc-scene[data-character="pear"]',
      );
      await expect(scene).toHaveClass("cc-wash-a");
      const image = scene?.querySelector("svg");
      await expect(image).toBeVisible();
      if (compactIllustration) await expect(image).toHaveClass("cc-art-panel");
      else await expect(image).not.toHaveClass("cc-art-panel");
      await checkWidths(canvasElement);
    },
  };
}

export const ReadOnly = recipient(false);
export const JustCreated = recipient(true);
