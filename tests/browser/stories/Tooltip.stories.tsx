import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { Tooltip } from "@/components/Tooltip/Tooltip";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/Tooltip",
  component: Tooltip,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof Tooltip>;

function description(globals: Record<string, unknown>, creator: boolean) {
  const ui = storyLabels(globals);
  return creator
    ? {
        label: ui.creatorHelp,
        text: [ui.entryWarning, ui.safetyWarning].join("\n\n"),
      }
    : { label: ui.safetyHelp, text: ui.safetyWarning };
}

function checkDescription(creator: boolean): Story["play"] {
  return async ({ globals, canvasElement, userEvent }) => {
    const screen = within(canvasElement);
    const { label, text } = description(globals, creator);
    const help = screen.getByRole("button", { name: label });
    const spoken = text.replace("\n\n", " ");
    await expect(help).toHaveAccessibleDescription(spoken);
    await expect(screen.getByText(spoken)).not.toBeVisible();
    await userEvent.click(help);
    const bubble = screen.getByRole("tooltip");
    await expect(bubble).toHaveTextContent(spoken);
    await expect(help).toHaveAttribute("aria-describedby", bubble.id);
    await expect(screen.queryByRole("link")).not.toBeInTheDocument();
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.keyboard("{Escape}");
    await expect(help).toHaveFocus();
    await expect(screen.getByText(spoken)).not.toBeVisible();
    await expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  };
}

export const Information: Story = {
  render: (_, { globals }) => <Tooltip {...description(globals, true)} />,
  play: checkDescription(true),
};

export const FoodSafety: Story = {
  render: (_, { globals }) => <Tooltip {...description(globals, false)} />,
  play: checkDescription(false),
};

export const Multiple: Story = {
  render: (_, { globals }) => {
    const ui = storyLabels(globals);
    return (
      <>
        <Tooltip label={ui.safetyHelp} text={ui.safetyWarning} />
        <Tooltip label={ui.create} text={ui.freezeNote} />
      </>
    );
  },
  async play({ globals, canvasElement, userEvent }) {
    const screen = within(canvasElement);
    const ui = storyLabels(globals);
    const safety = screen.getByRole("button", { name: ui.safetyHelp });
    const creation = screen.getByRole("button", { name: ui.create });
    await expect(safety).toHaveAccessibleDescription(ui.safetyWarning);
    await expect(creation).toHaveAccessibleDescription(ui.freezeNote);
    for (const [trigger, text] of [
      [safety, ui.safetyWarning],
      [creation, ui.freezeNote],
    ] as const) {
      await userEvent.click(trigger);
      await expect(screen.getByRole("tooltip")).toHaveTextContent(text);
    }
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.click(creation);
    await expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  },
};
