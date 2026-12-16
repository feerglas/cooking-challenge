import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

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

// An unselected catalogue chip in the picker: pressing it asks the
// course to select the ingredient (the state itself is the page's).
export const Unselected: Story = {
  args: { name: "Basil", mode: "toggle", selected: false, onToggle: fn() },
  async play({ canvasElement, args, userEvent }) {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Basil", pressed: false });
    await expect(getComputedStyle(chip).cursor).toBe("pointer");
    await userEvent.click(chip);
    await expect(args.onToggle).toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A selected chip while the course is at its five-ingredient limit
// (doc-5): the limit blocks new selections, but deselecting still
// works, so the chip stays pressable and keeps its handler.
export const Selected: Story = {
  args: {
    name: "Sage",
    mode: "toggle",
    selected: true,
    blocked: true,
    onToggle: fn(),
  },
  async play({ canvasElement, args, userEvent }) {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Sage", pressed: true });
    await expect(chip).toBeVisible();
    // The check mark is decorative (aria-hidden): the pressed state
    // carries the meaning, never colour or glyph alone (doc-5).
    await expect(chip.querySelector(".cc-check")).toBeInTheDocument();
    await userEvent.click(chip);
    await expect(args.onToggle).toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// An unselected chip at the same limit: blocked, announced as
// aria-disabled, and pressing it does nothing.
export const Blocked: Story = {
  args: {
    name: "Thyme",
    mode: "toggle",
    selected: false,
    blocked: true,
    onToggle: fn(),
  },
  async play({ canvasElement, args, userEvent }) {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Thyme" });
    await expect(chip).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(chip).cursor).not.toBe("pointer");
    await userEvent.click(chip);
    await expect(args.onToggle).not.toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A selected ingredient in a course card (doc-5): removable, its
// accessible name the one localized sentence around the name.
export const Removable: Story = {
  args: { name: "Mint", mode: "removable", onRemove: fn() },
  async play({ canvasElement, args, globals, userEvent }) {
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", {
      name: labels.removeIngredient.replace("{name}", "Mint"),
    });
    await expect(chip).toBeVisible();
    await expect(chip).toHaveTextContent("Mint ×");
    await expect(getComputedStyle(chip).cursor).toBe("pointer");
    await userEvent.click(chip);
    await expect(args.onRemove).toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The challenge view (doc-5): a plain chip, no edge, no control.
export const ReadOnly: Story = {
  args: { name: "Dill", mode: "readonly" },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dill")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Course and custom ingredient names have no length cap (doc-3), so a
// creator's own word can be one long unbroken string: it wraps inside
// the chip - overflow-wrap anywhere, nothing truncates (doc-5) - and
// the localized Remove sentence carries it whole as the accessible
// name.
const longUnbrokenName =
  "extraagedparmesanwithtruffleoilandsmokedseasaltfromthefarmersmarket";

export const LongUnbrokenName: Story = {
  args: { name: longUnbrokenName, mode: "removable", onRemove: fn() },
  async play({ canvasElement, globals }) {
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", {
      name: labels.removeIngredient.replace("{name}", longUnbrokenName),
    });
    await expect(chip).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
