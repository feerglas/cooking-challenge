import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/SiteLayout",
  component: SiteLayout,
  parameters: { layout: "fullscreen" },
  args: { children: null },
} satisfies Meta<typeof SiteLayout>;
export default meta;

export const NotFound: StoryObj<typeof meta> = {
  render: (_, { globals }) => (
    <SiteLayout>
      <h1>{storyLabels(globals).missingPage}</h1>
    </SiteLayout>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const page = within(canvasElement);
    const banner = within(page.getByRole("banner"));
    const labels = storyLabels(globals);
    await expect(banner.getByRole("link")).toBeVisible();
    await expect(
      banner.getByRole("button", { name: new RegExp(`^${labels.language}:`) }),
    ).toBeVisible();
    const toggle = banner.getByRole("button", { name: labels.theme });
    const site = canvasElement.querySelector(".cc-site")!;
    await userEvent.click(toggle);
    const manual = getComputedStyle(site).backgroundColor;
    await userEvent.click(toggle);
    await expect(getComputedStyle(site).backgroundColor).not.toBe(manual);
    const content = page.getByRole("main");
    await expect(content).toBeVisible();
    await expect(
      within(content).getByRole("heading", {
        name: storyLabels(globals).missingPage,
      }),
    ).toBeVisible();
    const footer = within(page.getByRole("contentinfo"));
    const legal = footer.getByRole("link");
    await expect(legal).toHaveStyle({ fontSize: "14px", fontWeight: "400" });
    await expect(legal.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
