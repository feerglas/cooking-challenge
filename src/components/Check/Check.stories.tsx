import type { Meta, StoryObj } from "@storybook/react";
import { useTranslations } from "next-intl";
import { expect, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { Check } from "./Check";

const meta = {
  component: Check,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Check>;

export default meta;

type Story = StoryObj<typeof meta>;

// The glyph never stands alone in the interface: it sits beside the
// label whose state it echoes (doc-6), first as the check of a selected
// chip, later beside Copied in the share panel (TASK-15). This story
// shows exactly that pairing, with the catalogue label that will carry
// it there.
function CheckBesideLabel() {
  const t = useTranslations("ui");
  return (
    <p className="p-4">
      <Check /> {t("copied")}
    </p>
  );
}

export const BesideStateLabel: Story = {
  render: () => <CheckBesideLabel />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(canvas.getByText(labels.copied)).toBeVisible();
    // Decorative by design: the check is hidden from assistive
    // technology and never carries the state on its own (doc-6).
    const check = canvasElement.querySelector(".cc-check");
    await expect(check).toBeInTheDocument();
    await expect(check).toHaveAttribute("aria-hidden", "false");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
