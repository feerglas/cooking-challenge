import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import type { Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";
import { LegalLink } from "./LegalLink";

const meta = {
  component: LegalLink,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LegalLink>;
export default meta;

export const Footer: StoryObj<typeof meta> = {
  async play({ canvasElement, globals }) {
    const locale = (globals.locale ?? "en") as Locale;
    const labels = uiLabelsFor(locale);
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: labels.legalLink });
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    await expect(link).toHaveAccessibleDescription(labels.newTabHint);
    await expect(canvas.getByText(labels.newTabHint)).toHaveClass("sr-only");
    await expect(link).toHaveAttribute("href", `/${locale}/legal`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
