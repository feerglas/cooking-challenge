import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import { expectNoHorizontalOverflow, uiLabelsFor } from "../storyAssertions";

import { IngredientChip } from "./IngredientChip";

const meta = {
  component: IngredientChip,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof IngredientChip>;

export default meta;

type Story = StoryObj<typeof meta>;

// The sample ingredient names are data, not interface copy: an
// ingredient's name is the word of the catalogue or of the creator who
// typed it (doc-5), and it arrives through props in every language.
// The five names are the ones docs/design/components.html shows.

export const Unselected: Story = {
  args: { name: "Basil", mode: "toggle", selected: false },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Basil", pressed: false }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(canvasElement);
  },
};

export const Selected: Story = {
  args: { name: "Sage", mode: "toggle", selected: true },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Sage", pressed: true });
    await expect(chip).toBeVisible();
    // The check mark is decorative (aria-hidden): the pressed state
    // carries the meaning, never colour or glyph alone (doc-5).
    await expect(chip.querySelector(".cc-check")).toBeInTheDocument();
    await expectNoHorizontalOverflow(canvasElement);
  },
};

// A chip blocked by the five-ingredient course limit (doc-5 states):
// aria-disabled, no press; deselecting a selected chip still works.
export const Blocked: Story = {
  args: { name: "Thyme", mode: "toggle", selected: false, blocked: true },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Thyme" });
    await expect(chip).toBeVisible();
    await expect(chip).toHaveAttribute("aria-disabled", "true");
    await expectNoHorizontalOverflow(canvasElement);
  },
};

// A selected ingredient in a course card (doc-5): removable, its
// accessible name the one localized sentence around the name.
export const Removable: Story = {
  args: { name: "Mint", mode: "removable" },
  async play({ canvasElement, globals }) {
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", {
      name: labels.removeIngredient.replace("{name}", "Mint"),
    });
    await expect(chip).toBeVisible();
    await expect(chip).toHaveTextContent("Mint ×");
    await expectNoHorizontalOverflow(canvasElement);
  },
};

// The challenge view (doc-5): a plain chip, no edge, no control.
export const ReadOnly: Story = {
  args: { name: "Dill", mode: "readonly" },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dill")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
    await expectNoHorizontalOverflow(canvasElement);
  },
};
