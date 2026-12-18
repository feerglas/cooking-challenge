import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { CreatorSkeleton } from "@/components/CreatorSkeleton/CreatorSkeleton";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/CreatorSkeleton",
  component: CreatorSkeleton,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <SiteLayout>
        <Story />
      </SiteLayout>
    ),
  ],
} satisfies Meta<typeof CreatorSkeleton>;
export default meta;

export const Loading: StoryObj<typeof meta> = {
  async play({ globals, canvasElement }) {
    const page = within(canvasElement);
    const main = page.getByRole("main");
    const loading = page.getByText(storyLabels(globals).loading);
    const busy = loading.closest<HTMLElement>('[aria-busy="true"]');
    await expect(busy).toBeInTheDocument();
    await expect(main).toContainElement(busy);
    await expect(main).not.toHaveAttribute("aria-busy");
    await expect(
      page.getByRole("banner").closest('[aria-busy="true"]'),
    ).toBeNull();
    await expect(
      canvasElement.querySelectorAll(".cc-skeleton-card"),
    ).toHaveLength(1);
    await expect(canvasElement.querySelector(".cc-skeleton-intro")).toBeNull();
    await expect(loading).toHaveClass("cc-visually-hidden");
    const { width, height } = loading.getBoundingClientRect();
    await expect(Math.max(width, height)).toBeLessThanOrEqual(1);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
