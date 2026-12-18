import type { Meta, StoryObj } from "@storybook/react";
import { expect, spyOn, within } from "storybook/test";
import { ShareLinkPanel } from "@/components/ShareLinkPanel/ShareLinkPanel";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/ShareLinkPanel",
  component: ShareLinkPanel,
  parameters: { layout: "fullscreen" },
  args: {
    link: "https://pantry.example/c/river7moon3violet9quince4gold6pear8sage2",
  },
} satisfies Meta<typeof ShareLinkPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  async play({ canvasElement, globals, args }) {
    const screen = within(canvasElement);
    const { shareHeading, shareBody, shareKeep, copyLink } =
      storyLabels(globals);
    await expect(
      screen.getByRole("heading", { name: shareHeading }),
    ).toBeVisible();
    for (const text of [shareBody, args.link, shareKeep]) {
      await expect(screen.getByText(text)).toBeVisible();
    }
    await expect(screen.getByRole("button", { name: copyLink })).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

function copyAttempt(allowed: boolean): Story["play"] {
  return async ({ canvasElement, globals, args, userEvent }) => {
    const screen = within(canvasElement);
    const ui = storyLabels(globals);
    const write = spyOn(navigator.clipboard, "writeText");
    try {
      if (allowed) write.mockResolvedValue(undefined);
      else write.mockRejectedValue(new Error("Permission denied"));
      await userEvent.click(screen.getByRole("button", { name: ui.copyLink }));
      await expect(write).toHaveBeenCalledWith(args.link);
      if (allowed) {
        const button = await screen.findByRole("button", { name: ui.copied });
        await expect(button).toBeVisible();
        await expect(
          button.closest('[aria-live="polite"]'),
        ).toBeInTheDocument();
        await expect(button.querySelector(".cc-check")).toBeInTheDocument();
      } else {
        const error = await screen.findByText(ui.copyFailed);
        await expect(error).toBeVisible();
        await expect(error.closest('[aria-live="polite"]')).toBeInTheDocument();
        await expect(screen.getByText(args.link)).toHaveStyle({
          "user-select": "all",
        });
      }
      await expectNoOverflowAtEveryViewport(canvasElement);
    } finally {
      write.mockRestore();
    }
  };
}

export const Copied: Story = { play: copyAttempt(true) };
export const CopyFailed: Story = { play: copyAttempt(false) };
