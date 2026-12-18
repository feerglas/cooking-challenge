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
  async play({ canvasElement, globals }) {
    const page = within(canvasElement);
    const banner = within(page.getByRole("banner"));
    for (const role of ["link", "button"]) {
      await expect(banner.getByRole(role)).toBeVisible();
    }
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
