import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { useTranslations } from "next-intl";
import { expectNoOverflowAtEveryViewport } from "../storyAssertions";
import { SiteLayout } from "./SiteLayout";

function MissingHeading() {
  const t = useTranslations("ui");
  return <h1>{t("missingPage")}</h1>;
}

const meta = {
  component: SiteLayout,
  parameters: { layout: "fullscreen" },
  args: { children: <MissingHeading /> },
} satisfies Meta<typeof SiteLayout>;
export default meta;

export const NotFound: StoryObj<typeof meta> = {
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const header = within(canvas.getByRole("banner"));
    await expect(header.getByRole("link")).toBeVisible();
    await expect(header.getByRole("button")).toBeVisible();
    await expect(canvas.getByRole("main")).toBeVisible();
    const link = within(canvas.getByRole("contentinfo")).getByRole("link");
    await expect(link).toHaveStyle({ fontWeight: "400", fontSize: "14px" });
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
