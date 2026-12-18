import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import { CourseCard } from "@/components/CourseCard/CourseCard";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";
import { courseCatalogue, fullSelection } from "./courseExamples";

const meta = {
  title: "components/CourseCard",
  component: CourseCard,
  decorators: [
    (Story) => (
      <div className="cc-paper mx-auto max-w-xl">
        <Story />
      </div>
    ),
  ],
  args: {
    index: 1,
    name: "",
    ingredients: [],
    catalogue: courseCatalogue,
    slugByName: Object.fromEntries(
      courseCatalogue.flatMap((g) =>
        g.ingredients.map((n) => [n, n.toLowerCase()]),
      ),
    ),
    onNameChange: fn(),
    onRemoveCourse: fn(),
    onToggleIngredient: fn(),
    onAddCustomIngredient: fn(),
    onRemoveIngredient: fn(),
  },
} satisfies Meta<typeof CourseCard>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Empty: Story = {
  async play({ args, canvasElement, globals, userEvent }) {
    const ui = storyLabels(globals);
    const screen = within(canvasElement);
    const field = screen.getByRole("textbox", { name: ui.courseName });
    await userEvent.type(field, "A");
    await expect(args.onNameChange).toHaveBeenCalledWith("A");
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("searchbox")).toHaveFocus();
    await userEvent.click(
      screen.getByRole("button", { name: ui.removeCourse }),
    );
    await expect(args.onRemoveCourse).toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const PartlyFilled: Story = {
  args: {
    name: "Garden starter",
    ingredients: [{ name: "Orange", slug: "orange" }, { name: "Smoked salt" }],
  },
  async play({ args, globals, canvasElement, userEvent }) {
    const ui = storyLabels(globals);
    const chip = within(canvasElement).getByRole("button", {
      name: ui.removeIngredient.replace("{name}", "Orange"),
    });
    await expect(
      chip.querySelector('[data-ingredient="orange"]'),
    ).toBeVisible();
    await userEvent.click(chip);
    await expect(args.onRemoveIngredient).toHaveBeenCalledWith(0);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const FullAtLimit: Story = {
  args: {
    name: "Garden starter",
    ingredients: fullSelection.map((name) => ({
      name,
      slug: name.toLowerCase(),
    })),
  },
  async play({ globals, canvasElement }) {
    await expect(
      within(canvasElement).getByText(
        storyLabels(globals).count.replace("{n}", "5"),
      ),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const Invalid: Story = {
  render: (args, { globals }) => (
    <CourseCard
      {...args}
      nameError={storyLabels(globals).courseNameError}
      ingredientError={storyLabels(globals).courseIngredientError}
    />
  ),
  async play({ globals, canvasElement }) {
    const ui = storyLabels(globals);
    const screen = within(canvasElement);
    await expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      ui.courseNameError,
    );
    await expect(screen.getByRole("searchbox")).toHaveAccessibleDescription(
      ui.courseIngredientError,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
