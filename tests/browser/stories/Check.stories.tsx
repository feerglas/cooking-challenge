import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { Check } from "@/components/Check/Check";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/Check",
  component: Check,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Check>;
export default meta;

export const BesideStateLabel: StoryObj<typeof meta> = {
  render: (_, { globals }) => (
    <p className="p-4">
      <Check /> {storyLabels(globals).copied}
    </p>
  ),
  async play({ canvasElement, globals }) {
    const caption = within(canvasElement).getByText(
      storyLabels(globals).copied,
    );
    await expect(caption).toBeVisible();
    const mark = caption.querySelector(".cc-check");
    await expect(mark).toBeInTheDocument();
    await expect(mark).toHaveAttribute("aria-hidden", "true");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
