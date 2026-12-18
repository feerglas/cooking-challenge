import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { LegalLink } from "@/components/LegalLink/LegalLink";
import {
  expectNoOverflowAtEveryViewport,
  storyLocale,
  uiLabelsFor,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/LegalLink",
  component: LegalLink,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LegalLink>;
export default meta;

export const Footer: StoryObj<typeof meta> = {
  async play({ globals, canvasElement }) {
    const locale = storyLocale(globals);
    const { legalLink, newTabHint, footerTagline } = uiLabelsFor(locale);
    const screen = within(canvasElement);
    const footer = within(screen.getByRole("contentinfo"));
    await expect(footer.getByText("© 2026 Yves Tscherry.")).toBeVisible();
    await expect(footer.getByText(footerTagline)).toBeVisible();
    const link = screen.getByRole("link");
    await expect(link).toHaveAccessibleName(legalLink);
    await expect(link).toHaveAccessibleDescription(newTabHint);
    await expect(screen.getByText(newTabHint)).toHaveClass("sr-only");
    const attributes = {
      rel: "noopener noreferrer",
      target: "_blank",
      href: `/${locale}/legal`,
    };
    for (const [name, value] of Object.entries(attributes)) {
      await expect(link).toHaveAttribute(name, value);
    }
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
