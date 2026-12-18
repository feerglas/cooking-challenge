import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import { IngredientChip } from "@/components/IngredientChip/IngredientChip";
import { type Locale, routing } from "@/i18n/routing";
import {
  expectNoOverflowAtEveryViewport as checkWidths,
  uiLabelsFor,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/IngredientChip",
  parameters: { layout: "fullscreen" },
  component: IngredientChip,
} satisfies Meta<typeof IngredientChip>;
export default meta;

type Story = StoryObj<typeof meta>;

function toggle(name: string, selected: boolean, blocked: boolean): Story {
  const enabled = selected || !blocked;
  return {
    args: { mode: "toggle", name, blocked, selected, onToggle: fn() },
    async play({ canvasElement, args, userEvent }) {
      const button = within(canvasElement).getByRole("button", {
        name,
        pressed: selected,
      });
      await expect(button).toBeVisible();
      const mark = button.querySelector(".cc-check");
      if (selected) {
        await expect(mark).toBeInTheDocument();
        await expect(mark).toHaveAttribute("aria-hidden", "true");
      } else {
        await expect(mark).toBeNull();
      }
      const pointer = getComputedStyle(button).cursor;
      if (enabled) {
        await expect(button).not.toHaveAttribute("aria-disabled");
        await expect(pointer).toBe("pointer");
        await userEvent.click(button);
        await expect(args.onToggle).toHaveBeenCalledTimes(1);
      } else {
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await expect(pointer).not.toBe("pointer");
        await userEvent.click(button);
        await expect(args.onToggle).not.toHaveBeenCalled();
      }
      await checkWidths(canvasElement);
    },
  };
}

export const Unselected = toggle("Basil", false, false);
export const Selected = toggle("Sage", true, true);
export const Blocked = toggle("Thyme", false, true);

function removable(name: string): Story {
  return {
    args: { name, onRemove: fn(), mode: "removable" },
    async play({ canvasElement, args, globals, userEvent }) {
      const locale = (globals.locale as Locale) ?? routing.defaultLocale;
      const label = uiLabelsFor(locale).removeIngredient.replace(
        "{name}",
        name,
      );
      const remove = within(canvasElement).getByRole("button", { name: label });
      await expect(remove).toBeVisible();
      await expect(remove).toHaveTextContent(`${name} ×`);
      await expect(remove).not.toHaveAttribute("aria-pressed");
      await expect(getComputedStyle(remove).cursor).toBe("pointer");
      await userEvent.click(remove);
      await expect(args.onRemove).toHaveBeenCalledTimes(1);
      await checkWidths(canvasElement);
    },
  };
}

export const Removable = removable("Mint");
export const LongUnbrokenName = removable(
  "extraagedparmesanwithtruffleoilandsmokedseasaltfromthefarmersmarket",
);

export const ReadOnly: Story = {
  args: { mode: "readonly", name: "Dill" },
  async play({ canvasElement, args }) {
    const screen = within(canvasElement);
    const label = screen.getByText(args.name, { selector: "span.cc-chip" });
    await expect(label).toBeVisible();
    await expect(screen.queryByRole("button")).toBeNull();
    await checkWidths(canvasElement);
  },
};
