import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import { SiteLayout } from "../SiteLayout/SiteLayout";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { CreatorSkeleton } from "./CreatorSkeleton";

const meta = {
  component: CreatorSkeleton,
  // Fullscreen so a viewport preset judges the page at its true width.
  parameters: { layout: "fullscreen" },
  render: () => (
    <SiteLayout>
      <CreatorSkeleton />
    </SiteLayout>
  ),
} satisfies Meta<typeof CreatorSkeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

// The loading screen in its page: the shared header stays outside the
// busy region, and the skeleton below it is the only loading state.
export const Loading: Story = {
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    const main = canvas.getByRole("main");
    await expect(main).not.toHaveAttribute("aria-busy");
    const busy = canvasElement.querySelector('[aria-busy="true"]');
    await expect(busy).not.toBeNull();
    await expect(main.contains(busy)).toBe(true);
    await expect(
      canvasElement.querySelector("header")?.closest('[aria-busy="true"]'),
    ).toBeNull();
    await expect(canvasElement.querySelector(".cc-skeleton-intro")).toBeNull();
    await expect(
      canvasElement.querySelectorAll(".cc-skeleton-card"),
    ).toHaveLength(3);

    const loading = canvas.getByText(labels.loading);
    await expect(loading).toHaveClass("cc-visually-hidden");
    const box = loading.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(1);
    await expect(box.height).toBeLessThanOrEqual(1);

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
